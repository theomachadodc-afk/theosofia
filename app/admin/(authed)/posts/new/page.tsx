import type { Metadata } from "next";
import PostForm from "../PostForm";

export const metadata: Metadata = {
  title: "Novo post — admin",
};

export default function NewPostPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-8 font-serif text-3xl text-fg">Novo post</h1>
      <PostForm mode="new" />
    </div>
  );
}
