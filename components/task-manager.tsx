"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Task = { id: string; text: string; completed: boolean };

export function TaskManager({ initialTasks }: { initialTasks: Task[] }) {
  const [items, setItems] = useState(initialTasks);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Could not add task");
    setItems([data.task, ...items]);
    setText("");
    router.refresh();
  }

  async function toggle(task: Task) {
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    });
    if (!res.ok) return;
    setItems(items.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    router.refresh();
  }

  async function reset() {
    if (!confirm("Delete all tasks?")) return;
    const res = await fetch("/api/tasks", { method: "DELETE" });
    if (!res.ok) return;
    setItems([]);
    router.refresh();
  }

  const done = items.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
        <p className="mt-1 text-muted">What do you want to get done today?</p>
      </div>

      <form onSubmit={add} className="card flex flex-col gap-3 p-5 sm:flex-row">
        <input
          className="input flex-1"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. Go to sport"
          maxLength={200}
        />
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? "Adding…" : "Add task"}
        </button>
      </form>
      {error && <p className="text-sm text-danger">{error}</p>}

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Your tasks <span className="text-sm font-normal text-muted">({done}/{items.length} done)</span>
          </h2>
          <button onClick={reset} className="btn btn-danger text-sm" disabled={!items.length}>
            Reset tasks
          </button>
        </div>
        <ul className="mt-4 space-y-1">
          {items.map((task) => (
            <li key={task.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-primary-soft">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggle(task)}
                className="size-4 accent-[var(--foreground)]"
              />
              <span className={task.completed ? "text-muted line-through" : ""}>{task.text}</span>
            </li>
          ))}
          {items.length === 0 && <li className="py-6 text-center text-sm text-muted">No tasks yet.</li>}
        </ul>
      </section>
    </div>
  );
}
