"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Content = { id: string; title: string; slug: string; published: boolean };
type Licence = { id: string; userId: string; contentId: string | null; expiresAt: string | null };
type Log = { id: number; userId: string; decision: string; reason: string; createdAt: string };

export function AdminPanel({
  content,
  licences,
  logs,
}: {
  content: Content[];
  licences: Licence[];
  logs: Log[];
}) {
  const router = useRouter();
  const [auditLogs, setAuditLogs] = useState<Log[]>(logs);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadLogs() {
    const res = await fetch("/api/admin/logs", { method: "POST" });
    if (res.ok) setAuditLogs((await res.json()).logs);
    else router.refresh();
  }

  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(true);

  const [grantUserId, setGrantUserId] = useState("");
  const [grantContentId, setGrantContentId] = useState("all");
  const [expiresAt, setExpiresAt] = useState("");

  async function createContent(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, title, body, published }),
    });
    setMessage(res.ok ? "Guide published." : `Failed: ${(await res.json()).error}`);
    setBusy(false);
    if (res.ok) {
      setSlug(""); setTitle(""); setBody("");
      await loadLogs();
      router.refresh();
    }
  }

  async function grant(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/admin/entitlements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: grantUserId,
        contentId: grantContentId === "all" ? null : grantContentId,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      }),
    });
    setMessage(res.ok ? "Licence granted." : `Failed: ${(await res.json()).error}`);
    setBusy(false);
    if (res.ok) {
      setGrantUserId(""); setExpiresAt("");
      await loadLogs();
      router.refresh();
    }
  }

  async function revoke(id: string) {
    const res = await fetch(`/api/admin/entitlements/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadLogs();
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin</h1>
        <p className="mt-1 text-muted">Publish guides, manage licences and review access.</p>
      </div>
      {message && <p className="text-sm text-primary">{message}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={createContent} className="card space-y-4 p-6">
          <h2 className="text-lg font-semibold">Publish a guide</h2>
          <input className="input" placeholder="slug (e.g. budgeting-basics)" value={slug} onChange={(e) => setSlug(e.target.value)} required />
          <input className="input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea className="input min-h-32" placeholder="Guide body" value={body} onChange={(e) => setBody(e.target.value)} required />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            Published
          </label>
          <button disabled={busy} className="btn btn-primary">Publish</button>
        </form>

        <form onSubmit={grant} className="card space-y-4 p-6">
          <h2 className="text-lg font-semibold">Grant a licence</h2>
          <input className="input" placeholder="User ID (UUID)" value={grantUserId} onChange={(e) => setGrantUserId(e.target.value)} required />
          <select className="input" value={grantContentId} onChange={(e) => setGrantContentId(e.target.value)}>
            <option value="all">All content</option>
            {content.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <div>
            <label className="mb-1 block text-sm">Expires at (optional)</label>
            <input className="input" type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
          </div>
          <button disabled={busy} className="btn btn-primary">Grant</button>
        </form>
      </div>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Published guides</h2>
        <ul className="mt-4 divide-y divide-border text-sm">
          {content.map((c) => (
            <li key={c.id} className="flex justify-between py-2">
              <span>{c.title} <span className="text-muted">/ {c.slug}</span></span>
              <span className={c.published ? "text-success" : "text-muted"}>{c.published ? "live" : "draft"}</span>
            </li>
          ))}
          {content.length === 0 && <li className="py-4 text-muted">No guides yet.</li>}
        </ul>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Active licences</h2>
        <ul className="mt-4 divide-y divide-border text-sm">
          {licences.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 py-2">
              <span className="truncate font-mono text-xs">{l.userId} → {l.contentId ?? "all"}</span>
              <button onClick={() => revoke(l.id)} className="btn btn-danger text-xs">Revoke</button>
            </li>
          ))}
          {licences.length === 0 && <li className="py-4 text-muted">No licences granted.</li>}
        </ul>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Access audit</h2>
        <ul className="mt-4 divide-y divide-border text-sm">
          {auditLogs.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 py-2">
              <span className="truncate font-mono text-xs">{l.userId}</span>
              <span className={`text-xs ${l.decision === "allow" ? "text-success" : "text-danger"}`}>
                {l.decision} · {l.reason}
              </span>
            </li>
          ))}
          {logs.length === 0 && <li className="py-4 text-muted">No access attempts recorded.</li>}
        </ul>
      </section>
    </div>
  );
}
