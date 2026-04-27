"use client";

import { useActionState, useEffect, useState } from "react";
import { slugify } from "@/lib/post-utils";
import type { Block } from "@/lib/types";
import BlockEditor from "./BlockEditor";
import { createPost, updatePost, type PostFormState } from "./actions";

const initialState: PostFormState = {};

type FormDefaults = {
  title: string;
  slug: string;
  tags: string;
  status: "draft" | "published";
  publishedAt: string;
  content: Block[];
};

const empty: FormDefaults = {
  title: "",
  slug: "",
  tags: "",
  status: "draft",
  publishedAt: new Date().toISOString().slice(0, 10),
  content: [],
};

type Props =
  | { mode: "new"; defaults?: Partial<FormDefaults> }
  | { mode: "edit"; id: string; defaults: FormDefaults };

export default function PostForm(props: Props) {
  const defaults: FormDefaults = { ...empty, ...(props.defaults ?? {}) };

  const action =
    props.mode === "new" ? createPost : updatePost.bind(null, props.id);
  const [state, formAction, pending] = useActionState(action, initialState);

  const [title, setTitle] = useState(defaults.title);
  const [slug, setSlug] = useState(defaults.slug);
  const [slugTouched, setSlugTouched] = useState(props.mode === "edit");

  useEffect(() => {
    if (!slugTouched) setSlug(slugify(title));
  }, [title, slugTouched]);

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm text-muted">
          Título
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="block w-full rounded border border-border bg-bg px-3 py-2 text-fg outline-none focus:border-accent"
        />
      </div>

      <div>
        <label htmlFor="slug" className="mb-1 block text-sm text-muted">
          Slug{" "}
          <span className="text-xs">
            (usado na URL — gerado a partir do título)
          </span>
        </label>
        <input
          id="slug"
          name="slug"
          type="text"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(slugify(e.target.value));
          }}
          required
          className="block w-full rounded border border-border bg-bg px-3 py-2 font-mono text-sm text-fg outline-none focus:border-accent"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="tags" className="mb-1 block text-sm text-muted">
            Tags <span className="text-xs">(separadas por vírgula)</span>
          </label>
          <input
            id="tags"
            name="tags"
            type="text"
            defaultValue={defaults.tags}
            placeholder="filosofia, tecnologia"
            className="block w-full rounded border border-border bg-bg px-3 py-2 text-fg outline-none focus:border-accent"
          />
        </div>

        <div>
          <label
            htmlFor="publishedAt"
            className="mb-1 block text-sm text-muted"
          >
            Data de publicação
          </label>
          <input
            id="publishedAt"
            name="publishedAt"
            type="date"
            defaultValue={defaults.publishedAt}
            className="block w-full rounded border border-border bg-bg px-3 py-2 text-fg outline-none focus:border-accent"
          />
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm text-muted">Status</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="status"
            value="draft"
            defaultChecked={defaults.status === "draft"}
          />
          Rascunho
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="status"
            value="published"
            defaultChecked={defaults.status === "published"}
          />
          Publicado
        </label>
      </fieldset>

      <div>
        <label className="mb-1 block text-sm text-muted">Conteúdo</label>
        <BlockEditor initial={defaults.content} name="content" />
      </div>

      {state.error && (
        <p className="text-sm text-red-500" role="alert">
          {state.error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-fg px-4 py-2 text-bg transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {pending
            ? "Salvando…"
            : props.mode === "new"
              ? "Criar post"
              : "Salvar"}
        </button>
        <a
          href="/admin"
          className="text-sm text-muted transition-colors hover:text-fg"
        >
          Cancelar
        </a>
      </div>
    </form>
  );
}
