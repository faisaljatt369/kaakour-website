import "server-only";

// Saves leads through the database function request_visit (supabase/migrations). Only the public
// key is used: it can call that function and nothing else, so it may be known to anyone. The
// service role key must never be put here.

export type SaveResult = "saved" | "too_many" | "invalid" | "unavailable";

type VisitRecord = {
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  date: string;
  time: string;
  language: "en" | "ar";
  source: Record<string, string>;
};

export function leadsConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
}

export async function saveVisitRequest(visit: VisitRecord): Promise<SaveResult> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return "unavailable";

  let response: Response;
  try {
    response = await fetch(`${url}/rest/v1/rpc/request_visit`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({
        p_name: visit.name,
        p_phone: visit.phone,
        p_email: visit.email,
        p_message: visit.message,
        p_date: visit.date,
        p_time: visit.time,
        p_language: visit.language,
        p_source: visit.source,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error("Visit request could not reach the database", error);
    return "unavailable";
  }

  if (response.ok) return "saved";

  // The function raises short codes such as "too_many" or "invalid_phone" as the error message.
  const body = (await response.json().catch(() => null)) as { message?: string } | null;
  const code = body?.message ?? "";
  if (code === "too_many") return "too_many";
  if (code.startsWith("invalid_")) return "invalid";
  console.error("Visit request was refused by the database", response.status, code);
  return "unavailable";
}
