import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { posts } from "@/lib/repository";
import PostForm from "../../PostForm";
import DeletePostButton from "./DeletePostButton";

export const metadata: Metadata = {
  title: "Editar post — admin",
};

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await posts.getById(id);
  if (!post) notFound();

  const defaults = {
    title: post.title,
    slug: post.slug,
    tags: post.tags.join(", "),
    status: post.status,
    publishedAt: post.publishedAt.slice(0, 10),
    content: post.content,
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-start justify-between gap-4">
        <h1 className="font-serif text-3xl text-fg">Editar post</h1>
        <DeletePostButton id={post.id} title={post.title} />
      </div>
      <PostForm mode="edit" id={post.id} defaults={defaults} />
    </div>
  );
}
