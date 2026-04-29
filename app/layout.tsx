import type { Metadata } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const blogName = process.env.NEXT_PUBLIC_BLOG_NAME ?? "Theosofia";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const defaultDescription =
  "Reservatório mental de ideias validadas — uma jornada de filosofia, tecnologia e arte.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: blogName,
    template: `%s — ${blogName}`,
  },
  description: defaultDescription,
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: `${blogName} — RSS` },
      ],
    },
  },
  openGraph: {
    type: "website",
    siteName: blogName,
    title: blogName,
    description: defaultDescription,
    url: "/",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary",
    title: blogName,
    description: defaultDescription,
  },
};

const themeBootstrap = `
(function() {
  try {
    var t = localStorage.getItem('theme');
    var html = document.documentElement;
    html.classList.remove('dark', 'goodra');
    if (t === 'lunala') {
      html.classList.add('dark');
    } else if (t === 'goodra') {
      html.classList.add('goodra');
    } else if (t === 'solgaleo') {
      // default — sem classe
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      html.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${playfair.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
