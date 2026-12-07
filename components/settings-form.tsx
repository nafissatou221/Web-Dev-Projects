"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/theme-provider";
import type { Currency, Theme } from "@/lib/db/schema";

export function SettingsForm({ currency }: { currency: Currency }) {
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(currency);
  const { theme: selectedTheme, setTheme } = useTheme();
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function persist(body: { currency: Currency; theme: Theme }) {
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) router.refresh();
    return res.ok;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const ok = await persist({ currency: selectedCurrency, theme: selectedTheme });
    setBusy(false);
    setMessage(ok ? "Preferences saved." : "Could not save preferences.");
  }

  async function changeTheme(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as Theme;
    const box = e.target.getBoundingClientRect();
    setTheme(next, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
    const ok = await persist({ currency: selectedCurrency, theme: next });
    if (!ok) setMessage("Could not save theme.");
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-muted">Personalise your LifeBalance experience.</p>
      </div>
      <form onSubmit={save} className="card space-y-6 p-6">
        <div>
          <label htmlFor="currency" className="mb-1 block text-sm font-medium">
            Currency
          </label>
          <select id="currency" className="input" value={selectedCurrency} onChange={(e) => setSelectedCurrency(e.target.value as Currency)}>
            <option value="XOF">Franc CFA (XOF)</option>
            <option value="EUR">Euro (EUR)</option>
            <option value="USD">US Dollar (USD)</option>
          </select>
          <p className="mt-2 text-xs text-muted">Amounts are stored in XOF and converted for display only.</p>
        </div>
        <div>
          <label htmlFor="theme" className="mb-1 block text-sm font-medium">
            Appearance
          </label>
          <select id="theme" className="input" value={selectedTheme} onChange={changeTheme}>
            <option value="light">Light mode</option>
            <option value="dark">Dark mode</option>
          </select>
        </div>
        {message && <p className="text-sm text-success">{message}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
