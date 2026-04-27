import { posts } from "@/lib/repository";
import { getPreview } from "@/lib/post-utils";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const BLOG = process.env.NEXT_PUBLIC_BLOG_NAME ?? "Theosofia";

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const all = await posts.getAllPublished();

  const items = all
    .map((p) => {
      const url = `${SITE}/posts/${p.slug}`;
      const description = getPreview(p.content, 300);
      const categories = p.tags
        .map((t) => `      <category>${escapeXml(t)}</category>`)
        .join("\n");
      return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(description)}</description>
${categories}
    </item>`;
    })
    .join("\n");

  const lastBuildDate =
    all.length > 0
      ? new Date(all[0].publishedAt).toUTCString()
      : new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(BLOG)}</title>
    <link>${SITE}</link>
    <description>Reservatório mental de ideias validadas — uma jornada de filosofia, tecnologia e arte.</description>
    <language>pt-BR</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
