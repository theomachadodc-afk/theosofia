"use client";

import { useActionState } from "react";
import { saveAbout, type AboutFormState } from "./actions";

const initial: AboutFormState = {};

export default function AboutForm({ initialContent }: { initialContent: string }) {
  const [state, formAction, pending] = useActionState(saveAbout, initial);

  return (
    <form action={formAction} className="space-y-4">
      <textarea
        name="content"
        defaultValue={initialContent}
        rows={20}
        required
        className="block w-full rounded border border-border bg-surface px-3 py-2 leading-relaxed text-fg outline-none focus:border-accent"
      />
      <p className="text-xs text-muted">
        Parágrafos separados por linha em branco.
      </p>
      {state.error && (
        <p className="text-sm text-red-500" role="alert">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p className="text-sm text-fg/80" role="status">
          Salvo.
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-fg px-4 py-2 text-bg transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Salvando…" : "Salvar"}
      </button>
    </form>
  );
}
