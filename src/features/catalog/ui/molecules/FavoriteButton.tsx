"use client";
import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
const KEY = "cayo-favorites-v1";
const EVENT = "cayo-favorites-change";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener(EVENT, callback); };
}
function snapshot() { try { return localStorage.getItem(KEY) || "[]"; } catch { return "[]"; } }
function serverSnapshot() { return "[]"; }
function decode(raw: string): string[] {
  try { const value = JSON.parse(raw); return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : []; } catch { return []; }
}
export function useFavoriteIds() {
  return decode(useSyncExternalStore(subscribe, snapshot, serverSnapshot));
}
export function FavoriteButton({ id }: { id: string }) {
  const saved = useFavoriteIds().includes(id);
  function toggle() {
    const ids = decode(snapshot());
    try {
      localStorage.setItem(KEY, JSON.stringify(ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]));
      window.dispatchEvent(new Event(EVENT));
    } catch { alert("No se pudieron guardar los favoritos en este navegador."); }
  }
  return <button className="cayo-favorite-button" type="button" aria-label={saved ? "Quitar de favoritos" : "Guardar en favoritos"} aria-pressed={saved} title={saved ? "Quitar de favoritos" : "Guardar en favoritos"} onClick={toggle}><Heart size={19} fill={saved ? "currentColor" : "none"} /></button>;
}
