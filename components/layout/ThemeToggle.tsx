"use client";

import { useEffect, useState } from "react";

type Theme = "solgaleo" | "lunala" | "goodra";

const THEMES: Array<{
  id: Theme;
  label: string;
  swatch: string;
  border?: string;
}> = [
  {
    id: "solgaleo",
    label: "Solgaleo",
    swatch: "bg-[#FAFAF8]",
    border: "border-[#D8D2C5]",
  },
  {
    id: "lunala",
    label: "Lunala",
    swatch: "bg-[#0F0F0F]",
    border: "border-[#262626]",
  },
  {
    id: "goodra",
    label: "Goodra",
    swatch: "bg-gradient-to-br from-[#F5E0EE] via-[#ECE4F8] to-[#D8D4F0]",
    border: "border-[#C8BCE6]",
  },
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
      aria-label="Escolher tema"
      className="flex items-center gap-1.5"
    >
      {THEMES.map((t) => {
        const selected = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={t.label}
            title={t.label}
            onClick={() => pick(t.id)}
            className={`h-4 w-4 rounded-full border transition-all ${t.swatch} ${t.border ?? "border-transparent"} ${
              selected
                ? "ring-2 ring-fg ring-offset-2 ring-offset-bg"
                : "opacity-70 hover:opacity-100"
            }`}
          />
        );
      })}
    </div>
  );
}
