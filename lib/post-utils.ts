import type { Block, Post } from "./types";

export function getPreview(blocks: Block[], maxLength = 180): string {
  for (const block of blocks) {
    if (block.type === "lead" || block.type === "paragraph") {
      const text = block.text.trim();
      if (text.length === 0) continue;
      if (text.length <= maxLength) return text;
      return text.slice(0, maxLength).trimEnd() + "…";
    }
  }
  return "";
}

const monthNamesPt = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function monthName(month: number): string {
  return monthNamesPt[month - 1] ?? "";
}

export function formatPostDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export type ArchiveMonth = { month: number; count: number };
export type ArchiveYear = { year: number; months: ArchiveMonth[]; count: number };

export function buildArchive(posts: Post[]): ArchiveYear[] {
  const years = new Map<number, Map<number, number>>();
  for (const p of posts) {
    const d = new Date(p.publishedAt);
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const months = years.get(y) ?? new Map<number, number>();
    months.set(m, (months.get(m) ?? 0) + 1);
    years.set(y, months);
  }
  return Array.from(years.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, months]) => {
      const monthList = Array.from(months.entries())
        .sort((a, b) => b[0] - a[0])
        .map(([month, count]) => ({ month, count }));
      const count = monthList.reduce((acc, m) => acc + m.count, 0);
      return { year, months: monthList, count };
    });
}

export function filterPosts(
  posts: Post[],
  year?: number,
  month?: number,
): Post[] {
  return posts.filter((p) => {
    const d = new Date(p.publishedAt);
    if (year !== undefined && d.getUTCFullYear() !== year) return false;
    if (month !== undefined && d.getUTCMonth() + 1 !== month) return false;
    return true;
  });
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function groupPostsByYear(posts: Post[]): { year: number; posts: Post[] }[] {
  const map = new Map<number, Post[]>();
  for (const p of posts) {
    const y = new Date(p.publishedAt).getUTCFullYear();
    const list = map.get(y) ?? [];
    list.push(p);
    map.set(y, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, posts]) => ({ year, posts }));
}
