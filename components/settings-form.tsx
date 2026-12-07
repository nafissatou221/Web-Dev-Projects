"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Currency, Theme } from "@/lib/db/schema";

export function SettingsForm({ currency, theme }: { currency: Currency; theme: Theme }) {
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(currency);
  const [selectedTheme, setSelectedTheme] = useState<Theme>(theme);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency: selectedCurrency, theme: selectedTheme }),
    });
    setBusy(false);
    setMessage(res.ok ? "Preferences saved." : "Could not save preferences.");
    if (res.ok) router.refresh();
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
          <select id="theme" className="input" value={selectedTheme} onChange={(e) => setSelectedTheme(e.target.value as Theme)}>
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
