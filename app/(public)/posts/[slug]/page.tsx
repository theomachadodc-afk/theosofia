import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { posts } from "@/lib/repository";
import { formatPostDate, getPreview } from "@/lib/post-utils";
import BlockRenderer from "@/components/post/BlockRenderer";

type Params = { slug: string };

export async function generateStaticParams() {
  const all = await posts.getAllPublished();
  return all.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await posts.getBySlug(slug);
  if (!post || post.status !== "published") {
    return { title: "Post não encontrado" };
  }
  const description = getPreview(post.content, 160);
  const url = `/posts/${post.slug}`;

  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      tags: post.tags,
      locale: "pt_BR",
    },
    twitter: {
      card: "summary",
      title: post.title,
      description,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const post = await posts.getBySlug(slug);
  if (!post || post.status !== "published") notFound();

  const wasEdited =
    new Date(post.updatedAt).getTime() - new Date(post.publishedAt).getTime() >
    60 * 1000;

  return (
    <article className="mx-auto max-w-2xl">
      <header className="mb-10">
        <h1 className="font-serif text-4xl leading-tight text-fg">
          {post.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          <time dateTime={post.publishedAt}>
            {formatPostDate(post.publishedAt)}
          </time>
          {wasEdited && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                atualizado em{" "}
                <time dateTime={post.updatedAt}>
                  {formatPostDate(post.updatedAt)}
                </time>
              </span>
            </>
          )}
        </div>
      </header>

      <BlockRenderer blocks={post.content} />

      <footer className="mt-16 border-t border-border pt-6 text-sm text-muted">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/?tag=${encodeURIComponent(tag)}`}
                className="text-muted transition-colors hover:text-fg"
              >
                #{tag}
              </Link>
            ))}
          </div>
          <Link href="/" className="text-muted transition-colors hover:text-fg">
            ← Voltar
          </Link>
        </div>
      </footer>
    </article>
  );
}
