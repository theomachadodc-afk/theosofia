import type { Post } from "@/lib/types";
import { groupPostsByYear } from "@/lib/post-utils";
import PostCard from "./PostCard";

export default function PostList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <p className="text-muted italic">Nenhum post encontrado para esse período.</p>
    );
  }

  const groups = groupPostsByYear(posts);

  return (
    <div className="space-y-12">
      {groups.map(({ year, posts }) => (
        <section key={year}>
          <h2 className="mb-2 font-serif text-sm uppercase tracking-[0.2em] text-muted">
            {year}
          </h2>
          <div>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
