"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

import {
  UserRound, ChevronDown, LogIn,
  UserPlus, Package, Tag, LogOut,
  LayoutDashboard
} from "lucide-react";

import s from "./AccountMenu.module.css";

type AccountUser = {
  names: string;
  role: string;
};

export function AccountBar({
  compact = false
}: {
  compact?: boolean
}) {
  const pathname = usePathname();
  const enabled = compact || pathname !== "/";
  const [user, setUser] = useState<AccountUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();

    setLoading(true);

    fetch("/api/auth/me", {
      signal: controller.signal,
      cache: "no-store"
    })
      .then(r => {
        if (!r.ok) throw new Error("Session");
        return r.json();
      })
      .then(d => setUser(d.user || null))
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [enabled, pathname]);

  async function logout() {
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: "{}"
      });

      if (!response.ok) throw new Error("Logout");

      window.location.assign("/");
    } catch {
      setError("No se pudo cerrar sesión. Inténtalo nuevamente.");
    }
  }

  if (!enabled) return null;

  return (
    <div className={compact ? s.compact : s.standard + " cayo-account-standalone"}>
      <ThemeToggle />
      <details className={s.menu}>
        <summary className={s.trigger}>
          <UserRound size={21} />

          <span>
            {loading
              ? "Mi cuenta"
              : user
                ? "Hola, " + user.names.split(" ")[0]
                : "Mi cuenta"}
          </span>

          <ChevronDown size={15} />
        </summary>

        <div className={s.panel}>
          <div className={s.heading}>
            <strong>
              {user ? user.names : "Bienvenido a Cayo"}
            </strong>

            <small>
              {user ? "Administra tu cuenta" : "Accede a tu cuenta personal"}
            </small>
          </div>

          {loading ? (
            <p className={s.status}>Cargando cuenta...</p>
          ) : user ? (
            <>
              <Link href="/cuenta">
                <UserRound size={18} /> Mi perfil
              </Link>

              <Link href="/mis-pedidos">
                <Package size={18} /> Mis pedidos
              </Link>

              <Link href="/descuentos">
                <Tag size={18} /> Mis descuentos
              </Link>

              {["admin", "vendedor"].includes(user.role) && (
                <Link href="/gestion">
                  <LayoutDashboard size={18} />
                  Panel de gestión
                </Link>
              )}

              <button type="button" onClick={logout}>
                <LogOut size={18} /> Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link href="/login">
                <LogIn size={18} /> Iniciar sesión
              </Link>

              <Link href="/registro">
                <UserPlus size={18} /> Crear cuenta
              </Link>
            </>
          )}

          {error && (
            <p role="alert" className={s.status}>{error}</p>
          )}
        </div>
      </details>
    </div>
  );
}