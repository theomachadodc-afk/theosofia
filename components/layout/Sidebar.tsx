import Link from "next/link";
import type { ArchiveYear } from "@/lib/post-utils";
import { monthName } from "@/lib/post-utils";

type Props = {
  archive: ArchiveYear[];
  activeYear?: number;
  activeMonth?: number;
};

export default function Sidebar({ archive, activeYear, activeMonth }: Props) {
  return (
    <aside className="sticky top-24 self-start text-sm">
      <h2 className="mb-3 font-serif text-xs uppercase tracking-[0.2em] text-muted">
        Arquivo
      </h2>
      <nav>
        <ul className="space-y-4">
          <li>
            <Link
              href="/"
              className={
                activeYear === undefined
                  ? "text-fg"
                  : "text-muted transition-colors hover:text-fg"
              }
            >
              Todos
            </Link>
          </li>
          {archive.map((y) => {
            const yearActive = activeYear === y.year && activeMonth === undefined;
            return (
              <li key={y.year}>
                <Link
                  href={`/?year=${y.year}`}
                  className={
                    yearActive
                      ? "text-fg"
                      : "text-muted transition-colors hover:text-fg"
                  }
                >
                  {y.year}{" "}
                  <span className="text-xs text-muted">({y.count})</span>
                </Link>
                {activeYear === y.year && (
                  <ul className="mt-2 ml-3 space-y-1.5 border-l border-border pl-3">
                    {y.months.map((m) => {
                      const monthActive = activeMonth === m.month;
                      return (
                        <li key={m.month}>
                          <Link
                            href={`/?year=${y.year}&month=${m.month}`}
                            className={
                              monthActive
                                ? "text-fg"
                                : "text-muted transition-colors hover:text-fg"
                            }
                          >
                            {monthName(m.month)}{" "}
                            <span className="text-xs text-muted">
                              ({m.count})
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
