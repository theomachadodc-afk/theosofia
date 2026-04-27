import type { MetadataRoute } from "next";
import { posts } from "@/lib/repository";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const all = await posts.getAllPublished();
  const newest =
    all.length > 0 ? new Date(all[0].updatedAt) : new Date();

  return [
    {
      url: `${SITE}/`,
      lastModified: newest,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE}/about`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ...all.map((p) => ({
      url: `${SITE}/posts/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
