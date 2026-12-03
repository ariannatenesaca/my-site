import { createClient } from "@supabase/supabase-js";
import type { CapstoneAnswer, CapstoneProbe } from "@/lib/capstone-helpers";

function supabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function saveLatest(probe: CapstoneProbe, answer: CapstoneAnswer): Promise<void> {
  const client = supabase();
  if (!client) {
    throw new Error("Supabase env vars not set. See .env.example and the README.");
  }
  const { error } = await client.from("capstone_latest").upsert({
    key: "latest",
    probe,
    answer,
    updated_at: new Date().toISOString(),
  });
  if (!error) return;

  const fallback = await client.from("reasoning_latest").upsert({
    type: "capstone",
    problem: probe,
    answer,
    updated_at: new Date().toISOString(),
  });
  if (fallback.error) {
    throw new Error(`Could not save the latest capstone answer: ${error.message}`);
  }
}

export async function loadLatest(): Promise<{ probe: CapstoneProbe; answer: CapstoneAnswer } | null> {
  const client = supabase();
  if (!client) return null;
  const primary = await client
    .from("capstone_latest")
    .select("probe, answer")
    .eq("key", "latest")
    .maybeSingle();
  if (!primary.error && primary.data) {
    return primary.data as { probe: CapstoneProbe; answer: CapstoneAnswer };
  }

  const fallback = await client
    .from("reasoning_latest")
    .select("problem, answer")
    .eq("type", "capstone")
    .maybeSingle();
  if (fallback.error || !fallback.data) return null;
  return {
    probe: fallback.data.problem as CapstoneProbe,
    answer: fallback.data.answer as CapstoneAnswer,
  };
}
