"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatPostDate } from "@/lib/post-utils";

type Result = { slug: string; title: string; publishedAt: string };

export default function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query, open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-muted transition-colors hover:text-fg"
      >
        Buscar
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buscar posts"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-6 pt-24 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-md border border-border bg-bg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título, tag ou conteúdo…"
              className="w-full border-b border-border bg-transparent px-4 py-3 text-fg outline-none placeholder:text-muted"
            />
            <div className="max-h-80 overflow-y-auto">
              {loading && (
                <p className="px-4 py-3 text-sm text-muted">Buscando…</p>
              )}
              {!loading && query.trim() && results.length === 0 && (
                <p className="px-4 py-3 text-sm text-muted">
                  Nenhum resultado.
                </p>
              )}
              {!loading && !query.trim() && (
                <p className="px-4 py-3 text-sm text-muted">
                  Digite para buscar.
                </p>
              )}
              {results.map((r) => (
                <Link
                  key={r.slug}
                  href={`/posts/${r.slug}`}
                  onClick={() => setOpen(false)}
                  className="block border-b border-border px-4 py-3 last:border-b-0 hover:bg-surface"
                >
                  <div className="text-fg">{r.title}</div>
                  <div className="mt-0.5 text-xs text-muted">
                    {formatPostDate(r.publishedAt)}
                  </div>
                </Link>
              ))}
            </div>
            <div className="border-t border-border px-4 py-2 text-right text-xs text-muted">
              Esc para fechar
            </div>
          </div>
        </div>
      )}
    </>
  );
}
