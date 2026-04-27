import { getSupabaseAdmin } from "./supabase-client";
import type { SettingsRepository } from "./types";

const TABLE = "settings";

export const supabaseSettingsRepository: SettingsRepository = {
  async get(key) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from(TABLE)
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as { value: string } | null)?.value ?? null;
  },

  async set(key, value) {
    const sb = getSupabaseAdmin();
    const { error } = await sb
      .from(TABLE)
      .upsert({ key, value }, { onConflict: "key" });
    if (error) throw new Error(error.message);
  },
};
