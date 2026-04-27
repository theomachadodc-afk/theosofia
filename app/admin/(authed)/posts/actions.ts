"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { posts } from "@/lib/repository";
import { slugify } from "@/lib/post-utils";
import type { Block, PostStatus } from "@/lib/types";

export type PostFormState = { error?: string };

function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0);
}

function parsePublishedAt(raw: string): string {
  if (!raw) return new Date().toISOString();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return new Date(raw + "T12:00:00Z").toISOString();
  }
  const d = new Date(raw);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

// Aceita o que o BlockEditor manda, normaliza e descarta blocos vazios.
function sanitizeBlocks(raw: unknown): Block[] {
  if (!Array.isArray(raw)) return [];
  const out: Block[] = [];
  for (const b of raw) {
    if (!b || typeof b !== "object") continue;
    const obj = b as Record<string, unknown>;
    switch (obj.type) {
      case "paragraph":
      case "lead": {
        const text = String(obj.text ?? "").trim();
        if (text) out.push({ type: obj.type, text });
        break;
      }
      case "heading": {
        const text = String(obj.text ?? "").trim();
        const level = obj.level === 3 ? 3 : 2;
        if (text) out.push({ type: "heading", level, text });
        break;
      }
      case "quote": {
        const text = String(obj.text ?? "").trim();
        const source = String(obj.source ?? "").trim();
        if (text) {
          out.push({ type: "quote", text, ...(source ? { source } : {}) });
        }
        break;
      }
      case "bullet_list":
      case "ordered_list": {
        const items = Array.isArray(obj.items)
          ? obj.items.map((i) => String(i ?? "").trim()).filter(Boolean)
          : [];
        if (items.length) out.push({ type: obj.type, items });
        break;
      }
      case "code": {
        const code = String(obj.code ?? "");
        const language = String(obj.language ?? "").trim();
        if (code.trim()) {
          out.push({ type: "code", code, ...(language ? { language } : {}) });
        }
        break;
      }
      case "divider":
        out.push({ type: "divider" });
        break;
    }
  }
  return out;
}

function readForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const slugRaw = String(formData.get("slug") ?? "").trim();
  const tagsRaw = String(formData.get("tags") ?? "");
  const statusRaw = String(formData.get("status") ?? "draft");
  const publishedAtRaw = String(formData.get("publishedAt") ?? "");
  const contentRaw = String(formData.get("content") ?? "[]");

  const status: PostStatus = statusRaw === "published" ? "published" : "draft";
  const slug = slugRaw ? slugify(slugRaw) : slugify(title);
  const publishedAt = parsePublishedAt(publishedAtRaw);
  const tags = parseTags(tagsRaw);

  let parsed: unknown = [];
  try {
    parsed = JSON.parse(contentRaw);
  } catch {
    parsed = [];
  }
  const content = sanitizeBlocks(parsed);

  return { title, slug, tags, status, publishedAt, content };
}

export async function createPost(
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const fields = readForm(formData);
  if (!fields.title) return { error: "O título é obrigatório." };
  if (!fields.slug) return { error: "O slug é obrigatório." };
  if (fields.content.length === 0)
    return { error: "Adicione pelo menos um bloco de conteúdo preenchido." };

  try {
    await posts.create(fields);
  } catch (err) {
    return { error: (err as Error).message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function updatePost(
  id: string,
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const fields = readForm(formData);
  if (!fields.title) return { error: "O título é obrigatório." };
  if (!fields.slug) return { error: "O slug é obrigatório." };
  if (fields.content.length === 0)
    return { error: "Adicione pelo menos um bloco de conteúdo preenchido." };

  try {
    await posts.update(id, fields);
  } catch (err) {
    return { error: (err as Error).message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deletePost(id: string): Promise<void> {
  await posts.delete(id);
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function togglePublish(id: string): Promise<void> {
  const post = await posts.getById(id);
  if (!post) return;
  const next: PostStatus = post.status === "published" ? "draft" : "published";
  await posts.update(id, { status: next });
  revalidatePath("/");
  revalidatePath("/admin");
}
