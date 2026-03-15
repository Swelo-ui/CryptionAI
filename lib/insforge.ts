import { createClient } from "@insforge/sdk";

const baseUrl = process.env.INSFORGE_URL ?? process.env.NEXT_PUBLIC_INSFORGE_URL ?? "";
const anonKey = process.env.INSFORGE_ANON_KEY ?? process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY ?? "";

export const hasInsforgeConfig = Boolean(baseUrl && anonKey);

type InsforgeClient = ReturnType<typeof createClient>;

export const insforge = hasInsforgeConfig
  ? createClient({
      baseUrl,
      anonKey,
    })
  : null as InsforgeClient | null;
