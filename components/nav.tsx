"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Nav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/tasks", label: "Tasks" },
    { href: "/budget", label: "Budget" },
    { href: "/library", label: "Library" },
    { href: "/settings", label: "Settings" },
  ];
  if (isAdmin) links.push({ href: "/admin", label: "Admin" });

  return (
    <nav className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-6">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
