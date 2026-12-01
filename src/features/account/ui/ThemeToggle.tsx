"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

type Theme = "light" | "dark";

const KEY = "cayo-theme";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    function syncTheme() {
      let selected: Theme = "light";

      try {
        const stored = localStorage.getItem(KEY);

        if (stored === "dark" || stored === "light") {
          selected = stored;
        }
      } catch {
        selected =
          document.documentElement.dataset.cayoTheme === "dark"
            ? "dark"
            : "light";
      }

      document.documentElement.dataset.cayoTheme = selected;
      setTheme(selected);
    }

    syncTheme();

    window.addEventListener("cayo:theme", syncTheme);
    window.addEventListener("storage", syncTheme);

    return () => {
      window.removeEventListener("cayo:theme", syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  function toggleTheme() {
    const next: Theme =
      theme === "dark" ? "light" : "dark";

    document.documentElement.dataset.cayoTheme = next;

    try {
      localStorage.setItem(KEY, next);
    } catch {}

    setTheme(next);
    window.dispatchEvent(new Event("cayo:theme"));
  }

  return (
    <button
      type="button"
      className="cayo-theme-toggle"
      onClick={toggleTheme}
      aria-pressed={theme === "dark"}
      aria-label={
        theme === "dark"
          ? "Activar modo claro"
          : "Activar modo oscuro"
      }
      title={
        theme === "dark"
          ? "Modo claro"
          : "Modo oscuro"
      }
    >
      {theme === "dark"
        ? <Sun size={20} />
        : <Moon size={20} />}
    </button>
  );
}