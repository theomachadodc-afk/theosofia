import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mockPosts } from "../mock-posts";
import type { Block, Post } from "../types";
import type {
  CreatePostInput,
  PostsRepository,
  UpdatePostInput,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const POSTS_FILE = path.join(DATA_DIR, "posts.json");

async function ensureFile(): Promise<void> {
  try {
    await fs.access(POSTS_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      POSTS_FILE,
      JSON.stringify(mockPosts, null, 2),
      "utf-8",
    );
  }
}

async function readAll(): Promise<Post[]> {
  await ensureFile();
  const raw = await fs.readFile(POSTS_FILE, "utf-8");
  return JSON.parse(raw) as Post[];
}

async function writeAll(posts: Post[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = POSTS_FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(posts, null, 2), "utf-8");
  await fs.rename(tmp, POSTS_FILE);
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

export const jsonPostsRepository: PostsRepository = {
  async getAllPublished() {
    const posts = await readAll();
    return posts
      .filter((p) => p.status === "published")
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      );
  },

  async getAll() {
    const posts = await readAll();
    return posts.sort(
      (a, b) =>
        new Date(b.publishedAt ?? b.createdAt).getTime() -
        new Date(a.publishedAt ?? a.createdAt).getTime(),
    );
  },

  async getBySlug(slug) {
    const posts = await readAll();
    return posts.find((p) => p.slug === slug) ?? null;
  },

  async getById(id) {
    const posts = await readAll();
    return posts.find((p) => p.id === id) ?? null;
  },

  async create(input) {
    const posts = await readAll();
    if (posts.some((p) => p.slug === input.slug)) {
      throw new Error(`Slug "${input.slug}" já existe`);
    }
    const now = new Date().toISOString();
    const post: Post = {
      id: randomUUID(),
      title: input.title,
      slug: input.slug,
      content: input.content,
      tags: input.tags,
      status: input.status,
      publishedAt: input.publishedAt ?? now,
      createdAt: now,
      updatedAt: now,
    };
    posts.push(post);
    await writeAll(posts);
    return post;
  },

  async update(id, input) {
    const posts = await readAll();
    const idx = posts.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error(`Post ${id} não encontrado`);
    if (input.slug && input.slug !== posts[idx].slug) {
      if (posts.some((p) => p.id !== id && p.slug === input.slug)) {
        throw new Error(`Slug "${input.slug}" já existe`);
      }
    }
    const updated: Post = {
      ...posts[idx],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    posts[idx] = updated;
    await writeAll(posts);
    return updated;
  },

  async delete(id) {
    const posts = await readAll();
    const filtered = posts.filter((p) => p.id !== id);
    if (filtered.length === posts.length) {
      throw new Error(`Post ${id} não encontrado`);
    }
    await writeAll(filtered);
  },

  async search(query) {
    const posts = await readAll();
    const q = fold(query.trim());
    if (!q) return [];
    return posts
      .filter((p) => p.status === "published")
      .filter((p) => {
        if (fold(p.title).includes(q)) return true;
        if (p.tags.some((t) => fold(t).includes(q))) return true;
        const blob = fold(p.content.map(blockToText).join(" "));
        return blob.includes(q);
      });
  },
};
