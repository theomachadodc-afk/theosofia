import type { Metadata } from "next";
import { settings } from "@/lib/repository";

// Sempre lê do Supabase — assim edições via admin (ou direto no DB) entram
// na página em segundos sem precisar de redeploy.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sobre",
};

export default async function AboutPage() {
  const text = (await settings.get("about_content")) ?? "";
  const paragraphs = text.split(/\n\n+/).filter((p) => p.trim().length > 0);

  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="mb-8 font-serif text-3xl text-fg">Sobre</h1>
      <div className="prose-blog space-y-5 text-fg/90">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </article>
  );
}
