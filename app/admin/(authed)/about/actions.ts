"use server";

import { revalidatePath } from "next/cache";
import { settings } from "@/lib/repository";

export type AboutFormState = { saved?: boolean; error?: string };

export async function saveAbout(
  _prev: AboutFormState,
  formData: FormData,
): Promise<AboutFormState> {
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return { error: "O conteúdo não pode estar vazio." };
  await settings.set("about_content", content);
  revalidatePath("/about");
  revalidatePath("/admin/about");
  return { saved: true };
}
