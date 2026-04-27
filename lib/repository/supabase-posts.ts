import { getSupabaseAdmin } from "./supabase-client";
import type { Block, Post, PostStatus } from "../types";
import type {
  CreatePostInput,
  PostsRepository,
  UpdatePostInput,
} from "./types";

const TABLE = "posts";

// O banco usa snake_case; o domínio usa camelCase. Mapeamos nas duas pontas.
type Row = {
  id: string;
  title: string;
  slug: string;
  content: Block[];
  tags: string[];
  status: PostStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

function toPost(r: Row): Post {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    content: r.content ?? [],
    tags: r.tags ?? [],
    status: r.status,
    publishedAt: r.published_at ?? r.created_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function blockToText(b: Block): string {
  switch (b.type) {
    case "paragraph":
    case "lead":
    case "heading":
      return b.text;
    case "quote":
      return b.text + " " + (b.source ?? "");
    case "bullet_list":
    case "ordered_list":
      return b.items.join(" ");
    case "code":
      return b.code;
    case "divider":
      return "";
  }
}

export const supabasePostsRepository: PostsRepository = {
  async getAllPublished() {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error) throw new Error(error.message);
    return ((data as Row[] | null) ?? []).map(toPost);
  },

  async getAll() {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .order("published_at", { ascending: false, nullsFirst: false });
    if (error) throw new Error(error.message);
    return ((data as Row[] | null) ?? []).map(toPost);
  },

  async getBySlug(slug) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toPost(data as Row) : null;
  },

  async getById(id) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toPost(data as Row) : null;
  },

  async create(input: CreatePostInput) {
    const sb = getSupabaseAdmin();
    const row = {
      title: input.title,
      slug: input.slug,
      content: input.content,
      tags: input.tags,
      status: input.status,
      published_at: input.publishedAt ?? new Date().toISOString(),
    };
    const { data, error } = await sb
      .from(TABLE)
      .insert(row)
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") {
        throw new Error(`Slug "${input.slug}" já existe`);
      }
      throw new Error(error.message);
    }
    return toPost(data as Row);
  },

  async update(id, input: UpdatePostInput) {
    const sb = getSupabaseAdmin();
    const patch: Record<string, unknown> = {};
    if (input.title !== undefined) patch.title = input.title;
    if (input.slug !== undefined) patch.slug = input.slug;
    if (input.content !== undefined) patch.content = input.content;
    if (input.tags !== undefined) patch.tags = input.tags;
    if (input.status !== undefined) patch.status = input.status;
    if (input.publishedAt !== undefined) patch.published_at = input.publishedAt;

    const { data, error } = await sb
      .from(TABLE)
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error) {
      if (error.code === "23505") {
        throw new Error(`Slug "${input.slug}" já existe`);
      }
      if (error.code === "PGRST116") {
        throw new Error(`Post ${id} não encontrado`);
      }
      throw new Error(error.message);
    }
    return toPost(data as Row);
  },

  async delete(id) {
    const sb = getSupabaseAdmin();
    const { error, count } = await sb
      .from(TABLE)
      .delete({ count: "exact" })
      .eq("id", id);
    if (error) throw new Error(error.message);
    if (count === 0) throw new Error(`Post ${id} não encontrado`);
  },

  async search(query) {
    const sb = getSupabaseAdmin();
    const q = fold(query.trim());
    if (!q) return [];

    // Para ficar accent/case-insensitive, fazemos a busca em memória depois
    // de pegar todos os publicados. Para volumes maiores, dá para criar
    // coluna tsvector + GIN index e usar to_tsquery.
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error) throw new Error(error.message);

    const rows = ((data as Row[] | null) ?? []).map(toPost);
    return rows.filter((p) => {
      if (fold(p.title).includes(q)) return true;
      if (p.tags.some((t) => fold(t).includes(q))) return true;
      const blob = fold(p.content.map(blockToText).join(" "));
      return blob.includes(q);
    });
  },
};
