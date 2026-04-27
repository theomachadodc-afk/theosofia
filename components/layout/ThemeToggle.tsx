"use client";

import { useEffect, useState } from "react";

type Theme = "solgaleo" | "lunala";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const stored = (typeof window !== "undefined" &&
      localStorage.getItem("theme")) as Theme | null;
    if (stored === "solgaleo" || stored === "lunala") {
      setTheme(stored);
      return;
    }
    setTheme(document.documentElement.classList.contains("dark") ? "lunala" : "solgaleo");
  }, []);

  function toggle() {
    const next: Theme = theme === "lunala" ? "solgaleo" : "lunala";
    setTheme(next);
    if (next === "lunala") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  const label = theme === "lunala" ? "Lunala" : "Solgaleo";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Alternar tema (atual: ${label})`}
      className="text-sm tracking-wide text-muted transition-colors hover:text-fg"
      suppressHydrationWarning
    >
      {theme ? label : " "}
    </button>
  );
}
