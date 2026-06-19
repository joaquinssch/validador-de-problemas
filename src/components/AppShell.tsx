"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/problemas", label: "Bandeja de Problemas", icon: "🗂️" },
];

export default function AppShell({
  userEmail,
  children,
}: {
  userEmail: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const SidebarInner = (
    <div className="flex h-full flex-col gap-1 p-4">
      <div className="mb-5 px-2">
        <div className="text-lg font-semibold tracking-tight">
          Validador<span className="text-brand"> de Problemas</span>
        </div>
        <div className="mt-0.5 text-xs text-ink-faint">
          Hipótesis → evidencia real
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
              isActive(item.href)
                ? "bg-brand/15 text-ink font-medium"
                : "text-ink-muted hover:bg-surface-elevated hover:text-ink"
            }`}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-2 pt-4">
        <ThemeToggle />
        {userEmail && (
          <div className="truncate px-2 text-xs text-ink-faint" title={userEmail}>
            {userEmail}
          </div>
        )}
        <button onClick={signOut} className="btn-subtle w-full">
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface-muted md:block">
        <div className="sticky top-0 h-screen">{SidebarInner}</div>
      </aside>

      {/* Drawer mobile */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-64 border-r border-line bg-surface-muted">
            {SidebarInner}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar mobile */}
        <header className="flex items-center gap-3 border-b border-line bg-surface-muted px-4 py-3 md:hidden">
          <button
            onClick={() => setOpen(true)}
            className="btn-subtle px-2.5 py-1.5"
            aria-label="Abrir menú"
          >
            ☰
          </button>
          <span className="text-sm font-semibold">Validador de Problemas</span>
        </header>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
