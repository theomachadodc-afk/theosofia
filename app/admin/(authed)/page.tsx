import Link from "next/link";
import type { Metadata } from "next";
import { posts } from "@/lib/repository";
import { formatPostDate } from "@/lib/post-utils";
import { togglePublish } from "./posts/actions";

export const metadata: Metadata = {
  title: "Posts — admin",
};

export default async function AdminPostsPage() {
  const all = await posts.getAll();

  return (
    <div>
      <header className="mb-10 flex items-end justify-between">
        <div>
          <h1 className="font-serif text-3xl text-fg">Posts</h1>
          <p className="mt-1 text-sm text-muted">
            {all.length} {all.length === 1 ? "post" : "posts"} no total
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="rounded bg-fg px-4 py-2 text-sm text-bg transition-opacity hover:opacity-90"
        >
          + Novo post
        </Link>
      </header>

      {all.length === 0 ? (
        <p className="text-muted italic">Nenhum post ainda.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted">
              <th className="py-3 pr-4 font-normal">Título</th>
              <th className="py-3 pr-4 font-normal">Data</th>
              <th className="py-3 pr-4 font-normal">Status</th>
              <th className="py-3 pr-4 font-normal text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {all.map((post) => (
              <tr key={post.id} className="border-b border-border last:border-b-0">
                <td className="py-3 pr-4">
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="text-fg transition-colors hover:text-accent"
                  >
                    {post.title}
                  </Link>
                  {post.tags.length > 0 && (
                    <div className="mt-1 text-xs text-muted">
                      {post.tags.map((t) => `#${t}`).join(" ")}
                    </div>
                  )}
                </td>
                <td className="py-3 pr-4 text-muted">
                  {formatPostDate(post.publishedAt)}
                </td>
                <td className="py-3 pr-4">
                  {post.status === "published" ? (
                    <span className="text-fg">Publicado</span>
                  ) : (
                    <span className="text-muted">Rascunho</span>
                  )}
                </td>
                <td className="py-3 text-right">
                  <div className="flex justify-end gap-4">
                    <form action={togglePublish.bind(null, post.id)}>
                      <button
                        type="submit"
                        className="text-muted transition-colors hover:text-fg"
                      >
                        {post.status === "published" ? "Despublicar" : "Publicar"}
                      </button>
                    </form>
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="text-muted transition-colors hover:text-fg"
                    >
                      Editar
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
