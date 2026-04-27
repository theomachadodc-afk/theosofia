"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

const initial: LoginState = {};

export default function LoginForm({ from }: { from?: string }) {
  const [state, formAction, pending] = useActionState(login, initial);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="from" value={from ?? ""} />
      <label className="block">
        <span className="mb-1 block text-sm text-muted">E-mail</span>
        <input
          type="text"
          name="username"
          required
          autoComplete="username"
          className="block w-full rounded border border-border bg-bg px-3 py-2 text-fg outline-none focus:border-accent"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-muted">Senha</span>
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className="block w-full rounded border border-border bg-bg px-3 py-2 text-fg outline-none focus:border-accent"
        />
      </label>
      {state.error && (
        <p className="text-sm text-red-500" role="alert">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-fg px-4 py-2 text-bg transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
