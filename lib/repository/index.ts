// Camada de dados — uma única implementação ativa por vez.
//
// - Se NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY estão presentes,
//   usamos a impl Supabase (produção e dev com banco real).
// - Senão, fallback pro JSON file local em data/* (útil só pra dev offline).
//
// As duas implementações satisfazem as mesmas interfaces — qualquer caller
// (páginas, actions, API routes) é agnóstico ao backend.

import { jsonPostsRepository } from "./json-posts";
import { jsonSettingsRepository } from "./json-settings";
import { supabasePostsRepository } from "./supabase-posts";
import { supabaseSettingsRepository } from "./supabase-settings";
import type { PostsRepository, SettingsRepository } from "./types";

const useSupabase =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

export const posts: PostsRepository = useSupabase
  ? supabasePostsRepository
  : jsonPostsRepository;

export const settings: SettingsRepository = useSupabase
  ? supabaseSettingsRepository
  : jsonSettingsRepository;

export type {
  CreatePostInput,
  PostsRepository,
  SettingsRepository,
  UpdatePostInput,
} from "./types";
