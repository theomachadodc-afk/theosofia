import Link from "next/link";
import type { Post } from "@/lib/types";
import { formatPostDate, getPreview } from "@/lib/post-utils";

export default function PostCard({ post }: { post: Post }) {
  const preview = getPreview(post.content);
  return (
    <article className="border-b border-border py-7 last:border-b-0">
      <Link href={`/posts/${post.slug}`} className="group block">
        <h2 className="font-serif text-2xl text-fg transition-colors group-hover:text-accent">
          {post.title}
        </h2>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted">
          <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
          {post.tags.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="flex gap-2">
                {post.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </span>
            </>
          )}
        </div>
        {preview && (
          <p className="mt-3 text-fg/80 leading-relaxed line-clamp-2">{preview}</p>
        )}
      </Link>
    </article>
  );
}
