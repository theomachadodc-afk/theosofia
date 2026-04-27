import { promises as fs } from "node:fs";
import path from "node:path";
import type { SettingsRepository } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");

const DEFAULT_SETTINGS: Record<string, string> = {
  about_content: `Theosofia é um reservatório mental de ideias validadas — um caderno de campo público, mantido como acompanhamento de uma jornada de crescimento em filosofia, tecnologia e arte.

Aqui ficam apenas registros que sobreviveram a algum critério de retorno: o que pensei e ainda penso, o que li e ainda recomendaria, o que fiz e ainda assinaria. O resto fica de fora — não por descarte, mas por economia de atenção.

O conteúdo desta página é editável pelo painel admin.`,
};

async function read(): Promise<Record<string, string>> {
  try {
    const raw = await fs.readFile(SETTINGS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      SETTINGS_FILE,
      JSON.stringify(DEFAULT_SETTINGS, null, 2),
      "utf-8",
    );
    return { ...DEFAULT_SETTINGS };
  }
}

async function write(settings: Record<string, string>): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = SETTINGS_FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(settings, null, 2), "utf-8");
  await fs.rename(tmp, SETTINGS_FILE);
}

export const jsonSettingsRepository: SettingsRepository = {
  async get(key) {
    const s = await read();
    return s[key] ?? null;
  },
  async set(key, value) {
    const s = await read();
    s[key] = value;
    await write(s);
  },
};
