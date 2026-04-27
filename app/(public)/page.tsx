import Link from "next/link";
import { posts } from "@/lib/repository";
import { buildArchive, filterPosts, monthName } from "@/lib/post-utils";
import PostList from "@/components/post/PostList";
import Sidebar from "@/components/layout/Sidebar";

type SearchParams = { year?: string; month?: string; tag?: string };

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { year: yearStr, month: monthStr, tag: tagRaw } = await searchParams;
  const year = yearStr ? Number(yearStr) : undefined;
  const month = monthStr ? Number(monthStr) : undefined;
  const tag = tagRaw ? tagRaw.toLowerCase().trim() : undefined;

  const allPosts = await posts.getAllPublished();
  const archive = buildArchive(allPosts);

  let visible = filterPosts(allPosts, year, month);
  if (tag) visible = visible.filter((p) => p.tags.includes(tag));

  const heading = tag
    ? `Posts com #${tag}`
    : year === undefined
      ? "Todos os posts"
      : month === undefined
        ? `${year}`
        : `${monthName(month)} de ${year}`;

  return (
    <div className="grid grid-cols-1 gap-12 md:grid-cols-[12rem_1fr]">
      <Sidebar archive={archive} activeYear={year} activeMonth={month} />
      <div>
        <header className="mb-10">
          <h1 className="font-serif text-3xl text-fg">{heading}</h1>
          <div className="mt-1 flex items-center gap-3 text-sm text-muted">
            <span>
              {visible.length} {visible.length === 1 ? "post" : "posts"}
            </span>
            {tag && (
              <>
                <span aria-hidden="true">·</span>
                <Link
                  href="/"
                  className="text-muted underline-offset-4 transition-colors hover:text-fg hover:underline"
                >
                  Limpar filtro
                </Link>
              </>
            )}
          </div>
        </header>
        <PostList posts={visible} />
      </div>
    </div>
  );
}
