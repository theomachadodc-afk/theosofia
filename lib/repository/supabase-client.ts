// Cliente Supabase para uso server-side (com service_role).
// Singleton lazy: instanciamos só quando a primeira chamada acontece.
//
// ATENÇÃO: o service_role bypassa RLS. Esse cliente NUNCA deve sair de
// Server Components, Server Actions ou Route Handlers. Browser jamais.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (_client) return _client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL não definido");
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY não definido");

  _client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return _client;
}
