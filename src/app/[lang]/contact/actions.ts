"use server";

import { visitHours } from "@/config/visits";
import { leadsConfigured, saveVisitRequest } from "@/lib/leads";
import { checkVisit, normalizePhone, todayInLebanon } from "@/lib/visit-request";
import type { VisitErrors } from "@/lib/visit-request";

export type VisitState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; errors: VisitErrors }
  | { status: "too_many" }
  | { status: "failed" };

// Anyone can post to this action, so it trusts nothing from the form and checks every field again.
export async function submitVisit(_previous: VisitState, form: FormData): Promise<VisitState> {
  const read = (name: string, max = 200) => String(form.get(name) ?? "").slice(0, max);

  // Bots fill the hidden field or post at once; they get the success message and nothing is saved.
  const started = Number(read("started"));
  if (read("company") !== "" || !(started > 0) || Date.now() - started < 3000) {
    return { status: "sent" };
  }

  if (!leadsConfigured() || visitHours.slots.length === 0) return { status: "failed" };

  const input = {
    date: read("date", 10),
    time: read("time", 5),
    name: read("name", 120),
    phone: read("phone", 40),
    email: read("email", 160),
    message: read("message", 1200),
  };
  const errors = checkVisit(input, todayInLebanon());
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  const language = read("language", 2) === "ar" ? "ar" : "en";
  // Where the visitor came from, kept short: the page, the referring site and campaign tags.
  const source: Record<string, string> = {};
  for (const key of ["page", "referrer", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const value = read(key, 300);
    if (value) source[key] = value;
  }

  const result = await saveVisitRequest({
    name: input.name.trim(),
    phone: normalizePhone(input.phone),
    email: input.email.trim() || null,
    message: input.message.trim() || null,
    date: input.date,
    time: input.time,
    language,
    source,
  });

  if (result === "saved") return { status: "sent" };
  if (result === "too_many") return { status: "too_many" };
  // The database refused something the checks above let through: show the general message.
  return { status: "failed" };
}
