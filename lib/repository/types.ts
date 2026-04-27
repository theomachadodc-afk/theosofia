import type { Block, Post, PostStatus } from "../types";

export type CreatePostInput = {
  title: string;
  slug: string;
  content: Block[];
  tags: string[];
  status: PostStatus;
  publishedAt?: string;
};

export type UpdatePostInput = Partial<CreatePostInput>;

export interface PostsRepository {
  getAllPublished(): Promise<Post[]>;
  getAll(): Promise<Post[]>;
  getBySlug(slug: string): Promise<Post | null>;
  getById(id: string): Promise<Post | null>;
  create(input: CreatePostInput): Promise<Post>;
  update(id: string, input: UpdatePostInput): Promise<Post>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<Post[]>;
}

export interface SettingsRepository {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
}
