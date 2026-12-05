"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: "◫" },
  { label: "Logs", href: "/logs", icon: "≋" },
  { label: "Traces", href: "/apm/traces", icon: "⌁" },
  { label: "Monitors", href: "/monitors", icon: "◉" },
];

function isActive(href: string, pathname: string) {
  return href === "/apm/traces"
    ? pathname.startsWith(href)
    : pathname === href || (href === "/dashboard" && pathname === "/");
}

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const current = navigation.find((item) => isActive(item.href, pathname));

  return (
    <div className="app-shell">
      {menuOpen && (
        <button
          aria-label="Close navigation"
          className="sidebar-backdrop"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <Link
          aria-label="SignalDeck home"
          className="brand"
          href="/dashboard"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
              <path d="M3 13h4l2.2-6 4.1 11 2.3-6H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>
            <span className="brand-name">SignalDeck</span>
            <span className="brand-caption" style={{ display: "block" }}>Observe clearly</span>
          </span>
        </Link>

        <div className="nav-caption">Workspace</div>
        <nav aria-label="Primary navigation">
          {navigation.map((item) => (
            <Link
              aria-current={isActive(item.href, pathname) ? "page" : undefined}
              className={`nav-link ${isActive(item.href, pathname) ? "active" : ""}`}
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <span aria-hidden="true" className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="workspace-card">
            <div className="workspace-avatar">SD</div>
            <div>
              <div className="workspace-title">Local workspace</div>
              <div className="workspace-subtitle">Demo environment</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="crumbs">
            <button
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="mobile-menu-button"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? "×" : "☰"}
            </button>
            <span className="crumb-root">Workspace</span>
            <span className="crumb-root" aria-hidden="true">/</span>
            <span className="crumb-current">{current?.label ?? "Trace detail"}</span>
          </div>
          <div className="topbar-right">
            <span className="local-badge"><span className="local-dot" />Local demo</span>
            <span className="user-avatar" aria-label="Local user">SD</span>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
