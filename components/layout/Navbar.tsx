import Link from "next/link";
import SearchModal from "./SearchModal";
import ThemeToggle from "./ThemeToggle";

const blogName = process.env.NEXT_PUBLIC_BLOG_NAME ?? "Theosofia";
const linkedinUrl =
  process.env.NEXT_PUBLIC_LINKEDIN_URL ??
  "https://www.linkedin.com/in/the%C3%B3filo-jorge-machado";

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
            href={linkedinUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="text-muted transition-colors hover:text-fg"
          >
            LinkedIn
          </a>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
