import { visitHours } from "@/config/visits";

// The checks for a visit request, shared by the form (instant feedback) and the server action
// (the real check). The database function repeats them once more.

export type VisitField = "date" | "time" | "name" | "phone" | "email" | "message";
export type VisitErrors = Partial<Record<VisitField, true>>;

export type VisitInput = {
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  message: string;
};

const TIME_ZONE = "Asia/Beirut";

// Today's date in Lebanon as YYYY-MM-DD, whatever the visitor's or the server's own clock zone is.
export function todayInLebanon(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

// The open days from tomorrow onwards, as YYYY-MM-DD. Dates are handled at noon UTC so a
// daylight-saving change can never move one to another day.
export function bookableDates(today: string): string[] {
  const dates: string[] = [];
  const start = new Date(`${today}T12:00:00Z`);
  for (let offset = 1; offset <= Math.min(visitHours.daysAhead, 14); offset += 1) {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + offset);
    if (!visitHours.closedWeekdays.includes(day.getUTCDay())) dates.push(day.toISOString().slice(0, 10));
  }
  return dates;
}

// Lebanese numbers are stored in one form (+961...), so "03 267 741" and "+961 3 267 741", or
// "71 000 000" and "+961 71 000 000", count as the same phone for the daily limit. Lebanese numbers
// have 8 digits: a leading 0 (03 mobiles and landlines) or a 7 or 8 (70, 71, 76, 78, 79, 81 mobiles).
// Other numbers keep their own country code.
export function normalizePhone(raw: string): string {
  const compact = raw.replace(/[\s().-]/g, "");
  if (/^0[0-9]{7}$/.test(compact)) return `+961${compact.slice(1)}`;
  if (/^[78][0-9]{7}$/.test(compact)) return `+961${compact}`;
  // "3 267 741", an 03 mobile typed without its 0.
  if (/^3[0-9]{6}$/.test(compact)) return `+961${compact}`;
  if (/^00[0-9]{7,15}$/.test(compact)) return `+${compact.slice(2)}`;
  return compact;
}

export function checkVisit(input: VisitInput, today: string): VisitErrors {
  const errors: VisitErrors = {};
  if (!bookableDates(today).includes(input.date)) errors.date = true;
  if (!visitHours.slots.includes(input.time)) errors.time = true;
  const name = input.name.trim();
  if (name.length < 2 || name.length > 80) errors.name = true;
  if (!/^\+?[0-9]{7,15}$/.test(normalizePhone(input.phone))) errors.phone = true;
  const email = input.email.trim();
  if (email && (email.length > 120 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))) errors.email = true;
  if (input.message.trim().length > 1000) errors.message = true;
  return errors;
}
