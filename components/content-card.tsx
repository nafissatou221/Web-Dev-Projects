"use client";

import { useState } from "react";

export function ContentCard({
  id,
  title,
  viewerLabel,
}: {
  id: string;
  title: string;
  viewerLabel: string;
}) {
  const [body, setBody] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function open() {
    setBusy(true);
    setError(null);
    setBody(null);
    try {
      const gate = await fetch(`/api/content/${id}`, { method: "POST" });
      const gated = await gate.json();
      if (!gate.ok) throw new Error(gated.error ?? "Access denied");

      const read = await fetch(`/api/content/${id}?token=${encodeURIComponent(gated.token)}`);
      const content = await read.json();
      if (!read.ok) throw new Error(content.error ?? "Could not open guide");
      setBody(content.body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open guide");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-1 text-xs text-muted">Licensed content · DRM protected</p>
        </div>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
          Premium
        </span>
      </div>

      {body === null ? (
        <button onClick={open} disabled={busy} className="btn btn-primary mt-6 self-start">
          {busy ? "Checking licence…" : "Open guide"}
        </button>
      ) : (
        <div className="mt-6 border-t border-border pt-4">
          <div className="mb-3 flex items-center justify-between text-xs text-muted">
            <span>Watermark: {viewerLabel}</span>
            <span className="select-none">Copying and printing disabled</span>
          </div>
          <div
            className="max-h-96 overflow-auto whitespace-pre-wrap text-sm leading-relaxed select-none"
            onCopy={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
          >
            {body}
          </div>
        </div>
      )}
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
    </article>
  );
}
