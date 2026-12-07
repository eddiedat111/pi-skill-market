"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store, Library, LayoutDashboard, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/AuthContext";

export default function Header() {
  const { user, login, logout } = useAuth();
  const pathname = usePathname();
  const link = (href: string, label: string, icon: React.ReactNode) => (
    <Link href={href} className={pathname === href ? "nav-link active" : "nav-link"}>
      {icon}
      {label}
    </Link>
  );
  return (
    <header className="header">
      <Link href="/" className="brand">
        <span className="brand-mark">π</span>
        <span>
          <strong>Skill Market</strong>
          <small>Digital skills &amp; assets — pay only in Pi</small>
        </span>
      </Link>
      <nav className="nav">
        {link("/", "Marketplace", <Store size={16} />)}
        {link("/sell", "Sell", <LayoutDashboard size={16} />)}
        {link("/library", "My Library", <Library size={16} />)}
        <Link href="/privacy" className="nav-link">
          <ShieldCheck size={16} /> Privacy
        </Link>
      </nav>
      <div className="auth">
        {user ? (
          <>
            <span className="user-chip" title={user.devMode ? "DEV MODE login — not a real Pi account" : "Signed in with Pi"}>
              @{user.username}
              {user.devMode && <em>dev</em>}
            </span>
            <button className="btn btn-ghost" onClick={logout}>
              <LogOut size={15} /> Sign out
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={() => void login()}>
            <LogIn size={15} /> Sign in with Pi
          </button>
        )}
      </div>
    </header>
  );
}
