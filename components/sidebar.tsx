"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { SignOutButton } from "./sign-out-button";

const icons: Record<string, ReactNode> = {
  Dashboard: <rect x="3" y="3" width="7" height="7" rx="1" />,
  Tasks: <path d="m4 12 5 5L20 6" />,
  Budget: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M16 12h3" /></>,
  Library: <><path d="M4 5h7v14H4z" /><path d="M13 5h7v14h-7z" /></>,
  Settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.7-1L14.7 3h-4l-.4 2.1a7 7 0 0 0-1.7 1l-2.3-1-2 3.4L6.3 9a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.7 1l.4 2.1h4l.4-2.1a7 7 0 0 0 1.7-1l2.3 1 2-3.4-2-1.5a7 7 0 0 0 .1-1Z" /></>,
  Admin: <><path d="M12 3 4 6v6c0 4.4 3.2 7.7 8 9 4.8-1.3 8-4.6 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
};

export function Sidebar({
  isAdmin,
  userName,
  children,
}: {
  isAdmin: boolean;
  userName: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem("lb-sidebar") === "collapsed");
  }, []);

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("lb-sidebar", next ? "collapsed" : "open");
  }

  const links = ["Dashboard", "Tasks", "Budget", "Library", "Settings"];
  if (isAdmin) links.push("Admin");

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? "is-collapsed" : ""}`}>
        <div className="sidebar-head">
          <span className="sidebar-mark">L</span>
          <span className="sidebar-label font-semibold">LifeBalance</span>
        </div>

        <nav className="mt-4">
          {links.map((label) => {
            const href = `/${label.toLowerCase()}`;
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={label}
                href={href}
                title={label}
                className={`sidebar-link ${active ? "is-active" : ""}`}
              >
                <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  {icons[label]}
                </svg>
                <span className="sidebar-label text-sm font-medium">{label}</span>
              </Link>
            );
          })}
        </nav>

        <button type="button" onClick={toggle} className="btn btn-secondary sidebar-toggle" aria-label="Toggle sidebar">
          <svg
            className="btn-icon size-4 transition-transform duration-300"
            style={{ transform: collapsed ? "rotate(180deg)" : "none" }}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span className="btn-text text-sm">{collapsed ? "Expand" : "Collapse"}</span>
        </button>

        <div className="absolute bottom-4 left-0 w-full px-3">
          <div className="sidebar-foot-text truncate text-xs text-[var(--muted)]">{userName}</div>
        </div>
      </aside>

      <div className="app-content">
        <header className="app-topbar">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
            <span className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Workspace</span>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <span className="rounded-full bg-[var(--primary)] px-3 py-1 text-xs font-semibold text-[var(--on-primary)]">
                Admin
              </span>
            )}
            <SignOutButton />
          </div>
        </header>
        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}
