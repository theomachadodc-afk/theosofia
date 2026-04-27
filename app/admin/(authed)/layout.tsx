import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { logout } from "../actions";

export default async function AuthedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) redirect("/admin/login");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">
          <Link href="/admin" className="font-serif text-xl text-fg">
            Theosofia <span className="text-muted">· admin</span>
          </Link>
          <div className="flex items-center gap-6 text-sm">
            <Link
              href="/admin"
              className="text-muted transition-colors hover:text-fg"
            >
              Posts
            </Link>
            <Link
              href="/admin/about"
              className="text-muted transition-colors hover:text-fg"
            >
              Sobre
            </Link>
            <Link
              href="/"
              className="text-muted transition-colors hover:text-fg"
              target="_blank"
              rel="noreferrer noopener"
            >
              Ver blog ↗
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="text-muted transition-colors hover:text-fg"
              >
                Sair
              </button>
            </form>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </>
  );
}
