import type { Metadata } from "next";
import { settings } from "@/lib/repository";
import AboutForm from "./AboutForm";

export const metadata: Metadata = {
  title: "Editar sobre — admin",
};

export default async function AdminAboutPage() {
  const current = (await settings.get("about_content")) ?? "";
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-2 font-serif text-3xl text-fg">Sobre</h1>
      <p className="mb-8 text-sm text-muted">
        Conteúdo da página pública /about.
      </p>
      <AboutForm initialContent={current} />
    </div>
  );
}
