import Link from "next/link";
import SearchModal from "./SearchModal";
import ThemeToggle from "./ThemeToggle";

const blogName = process.env.NEXT_PUBLIC_BLOG_NAME ?? "Theosofia";
const githubUrl = process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">
        <Link
          href="/"
          className="font-serif text-xl tracking-tight text-fg transition-opacity hover:opacity-80"
        >
          {blogName}
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link
            href="/about"
            className="text-muted transition-colors hover:text-fg"
          >
            Sobre
          </Link>
          <SearchModal />
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="text-muted transition-colors hover:text-fg"
          >
            GitHub
          </a>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
