export type Block =
  | { type: "paragraph"; text: string }
  | { type: "lead"; text: string }
  | { type: "quote"; text: string; source?: string }
  | { type: "bullet_list"; items: string[] }
  | { type: "ordered_list"; items: string[] }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "code"; code: string; language?: string }
  | { type: "divider" };

export type PostStatus = "draft" | "published";

export type Post = {
  id: string;
  title: string;
  slug: string;
  content: Block[];
  tags: string[];
  status: PostStatus;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
};
