"use client";

import { useEffect, useState } from "react";

type Theme = "solgaleo" | "lunala" | "goodra";

const THEMES: Array<{ id: Theme; label: string }> = [
  { id: "solgaleo", label: "Solgaleo" },
  { id: "lunala", label: "Lunala" },
  { id: "goodra", label: "Goodra" },
];

function detectInitial(): Theme {
  if (typeof document === "undefined") return "solgaleo";
  const html = document.documentElement;
  if (html.classList.contains("dark")) return "lunala";
  if (html.classList.contains("goodra")) return "goodra";
  return "solgaleo";
}

export default function ThemeToggle() {
  const [active, setActive] = useState<Theme | null>(null);

  useEffect(() => {
    const stored =
      typeof window !== "undefined"
        ? (localStorage.getItem("theme") as Theme | null)
        : null;
    if (stored === "solgaleo" || stored === "lunala" || stored === "goodra") {
      setActive(stored);
    } else {
      setActive(detectInitial());
    }
  }, []);

  function pick(theme: Theme) {
    setActive(theme);
    const html = document.documentElement;
    html.classList.remove("dark", "goodra");
    if (theme === "lunala") html.classList.add("dark");
    else if (theme === "goodra") html.classList.add("goodra");
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  }

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className="flex items-center gap-2 text-sm"
      suppressHydrationWarning
    >
      {THEMES.map((t, i) => (
        <span key={t.id} className="flex items-center gap-2">
          <button
            type="button"
            role="radio"
            aria-checked={active === t.id}
            onClick={() => pick(t.id)}
            className={`tracking-wide transition-colors ${
              active === t.id
                ? "text-fg"
                : "text-muted hover:text-fg"
            }`}
          >
            {t.label}
          </button>
          {i < THEMES.length - 1 && (
            <span className="text-muted/50" aria-hidden="true">
              ·
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
