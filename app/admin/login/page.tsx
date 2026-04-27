import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Entrar — admin",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const session = await getCurrentSession();
  if (session) redirect("/admin");
  const { from } = await searchParams;

  return (
    <div className="mx-auto flex min-h-screen max-w-sm items-center justify-center px-6">
      <div className="w-full">
        <h1 className="mb-2 font-serif text-3xl text-fg">Theosofia</h1>
        <p className="mb-8 text-sm text-muted">Acesso ao painel.</p>
        <LoginForm from={from} />
      </div>
    </div>
  );
}
