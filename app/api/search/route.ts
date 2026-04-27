import { NextResponse, type NextRequest } from "next/server";
import { posts } from "@/lib/repository";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  if (!q.trim()) return NextResponse.json({ results: [] });

  const results = await posts.search(q);
  return NextResponse.json({
    results: results.slice(0, 20).map((p) => ({
      slug: p.slug,
      title: p.title,
      publishedAt: p.publishedAt,
    })),
  });
}
