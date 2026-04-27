"use client";

import { deletePost } from "../../actions";

export default function DeletePostButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  return (
    <form
      action={deletePost.bind(null, id)}
      onSubmit={(e) => {
        if (!confirm(`Excluir "${title}"? Essa ação não pode ser desfeita.`)) {
          e.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="text-sm text-red-500 transition-colors hover:text-red-400"
      >
        Excluir
      </button>
    </form>
  );
}
