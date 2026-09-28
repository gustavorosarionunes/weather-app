"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="flex items-center justify-between">
      <h1 className="text-2xl font-semibold text-white">Weather App</h1>

      {!loading &&
        (user ? (
          <div className="flex items-center gap-3 text-sm text-white">
            <span className="hidden text-white/80 sm:inline">{user.email}</span>
            <button
              onClick={() => logout()}
              className="rounded-lg bg-white/20 px-3 py-1.5 hover:bg-white/30"
            >
              Sair
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/30"
          >
            Entrar
          </Link>
        ))}
    </header>
  );
}
