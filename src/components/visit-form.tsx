"use client";

import { useActionState, useMemo, useState, useSyncExternalStore } from "react";
import type { InputHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";

import { submitVisit } from "@/app/[lang]/contact/actions";
import type { VisitState } from "@/app/[lang]/contact/actions";
import { Arrow } from "@/components/arrow";
import { visitHours } from "@/config/visits";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { bookableDates, checkVisit, todayInLebanon } from "@/lib/visit-request";
import type { VisitErrors, VisitField, VisitInput } from "@/lib/visit-request";

type VisitFormProps = {
  text: Dictionary["visitForm"];
  lang: Locale;
  phones: readonly { display: string; href: string }[];
};

const STEP_FIELDS: VisitField[][] = [["date", "time"], ["name", "phone", "email", "message"], []];
const EMPTY: VisitInput = { date: "", time: "", name: "", phone: "", email: "", message: "" };
const SOURCE_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

// Today is read in the browser only: the page is built ahead of time, so a date fixed on the
// server would go stale. Until it is known the day list stays empty.
const noSubscription = () => () => {};

// Read once in the browser: when the form was opened (bots post at once) and where the visitor came
// from. Returned as one string so React sees the same value on every read.
let openedAt = 0;
function readVisitMeta(): string {
  openedAt ||= Date.now();
  const params = new URLSearchParams(window.location.search);
  return JSON.stringify({
    started: String(openedAt),
    page: window.location.pathname,
    referrer: document.referrer,
    ...Object.fromEntries(SOURCE_KEYS.map((key) => [key, params.get(key) ?? ""])),
  });
}

const pick = (errors: VisitErrors, fields: VisitField[]): VisitErrors =>
  Object.fromEntries(fields.filter((field) => errors[field]).map((field) => [field, true]));

export function VisitForm({ text, lang, phones }: VisitFormProps) {
  const [state, action] = useActionState<VisitState, FormData>(submitVisit, { status: "idle" });
  const today = useSyncExternalStore(noSubscription, () => todayInLebanon(), () => null);
  const dates = useMemo(() => (today ? bookableDates(today) : []), [today]);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<VisitInput>(EMPTY);
  const [errors, setErrors] = useState<VisitErrors>({});
  const metaJson = useSyncExternalStore(noSubscription, readVisitMeta, () => "{}");
  const meta = useMemo(() => JSON.parse(metaJson) as Record<string, string>, [metaJson]);

  // When the server finds a problem, show it on the step that holds that field.
  const [handled, setHandled] = useState(state);
  if (handled !== state) {
    setHandled(state);
    if (state.status === "invalid") {
      setErrors(state.errors);
      setStep(STEP_FIELDS.findIndex((fields) => fields.some((field) => state.errors[field])));
    }
  }

  const locale = lang === "ar" ? "ar-LB-u-nu-latn" : "en-GB";
  const dayPart = (date: string, part: "weekday" | "day" | "month") =>
    new Intl.DateTimeFormat(locale, { [part]: part === "day" ? "numeric" : "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
  const fullDay = (date: string) =>
    new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

  const update = (field: VisitField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const goNext = () => {
    const found = today ? pick(checkVisit(values, today), STEP_FIELDS[step]) : { date: true as const };
    setErrors(found);
    if (Object.keys(found).length === 0) setStep(step + 1);
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="py-6">
        <p className="eyebrow">{text.steps[2]}</p>
        <h3 className="title-1 mt-5">{text.doneTitle}</h3>
        <p className="mt-4 max-w-md text-soft">{text.doneText}</p>
      </div>
    );
  }

  const field = (name: VisitField, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`visit-${name}`} className="label text-gold-dark">{label}</label>
      <input
        id={`visit-${name}`}
        name={name}
        value={values[name]}
        onChange={(event) => update(name, event.target.value)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `visit-${name}-error` : undefined}
        className={`mt-2 h-13 w-full border bg-paper px-4 text-base text-ink outline-none focus:border-ink ${errors[name] ? "border-[#B3261E]" : "border-ink/40"}`}
        {...props}
      />
      {errors[name] ? <p id={`visit-${name}-error`} className="mt-2 text-sm text-[#B3261E]">{text.errors[name]}</p> : null}
    </div>
  );

  return (
    <form action={action} noValidate>
      {/* Where the visitor stands: three steps with a gold line under the current one. */}
      <ol className="grid grid-cols-3 gap-3">
        {text.steps.map((name, index) => (
          <li key={name} aria-current={index === step ? "step" : undefined} className={`border-t-2 pt-3 text-xs sm:text-sm ${index <= step ? "border-gold-dark text-ink" : "border-ink/15 text-soft"}`}>
            <span dir="ltr">{index + 1}.</span> {name}
          </li>
        ))}
      </ol>

      {/* Every step stays in the form while hidden, so one submit sends all the answers. */}
      <fieldset hidden={step !== 0} className="mt-9">
        <legend className="title-3">{text.dayTitle}</legend>
        <p className="mt-2 text-soft">{text.dayText}</p>
        <p className="label mt-7 text-gold-dark">{text.day}</p>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7" role="radiogroup" aria-label={text.day}>
          {dates.map((date) => (
            <label key={date} className="cursor-pointer">
              <input type="radio" name="date" value={date} aria-label={fullDay(date)} checked={values.date === date} onChange={() => update("date", date)} className="peer sr-only" />
              <span className="flex min-h-18 flex-col items-center justify-center border border-ink/35 text-xs transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-stone peer-focus-visible:outline-2 peer-focus-visible:outline-gold-dark hover:border-ink">
                <span>{dayPart(date, "weekday")}</span>
                <span className="font-serif text-xl leading-tight">{dayPart(date, "day")}</span>
                <span>{dayPart(date, "month")}</span>
              </span>
            </label>
          ))}
        </div>
        {errors.date ? <p className="mt-2 text-sm text-[#B3261E]">{text.errors.date}</p> : null}

        <p className="label mt-7 text-gold-dark">{text.time}</p>
        <div className="mt-3 grid grid-cols-4 gap-2" role="radiogroup" aria-label={text.time}>
          {visitHours.slots.map((time) => (
            <label key={time} className="cursor-pointer">
              <input type="radio" name="time" value={time} checked={values.time === time} onChange={() => update("time", time)} className="peer sr-only" />
              <span dir="ltr" className="flex min-h-13 items-center justify-center border border-ink/35 text-sm transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-stone peer-focus-visible:outline-2 peer-focus-visible:outline-gold-dark hover:border-ink">
                {time}
              </span>
            </label>
          ))}
        </div>
        {errors.time ? <p className="mt-2 text-sm text-[#B3261E]">{text.errors.time}</p> : null}
        <button type="button" onClick={goNext} className="button-ink mt-8">{text.next} <Arrow /></button>
      </fieldset>

      <fieldset hidden={step !== 1} className="mt-9 space-y-5">
        <legend className="title-3">{text.detailsTitle}</legend>
        {field("name", text.name, { autoComplete: "name", maxLength: 80 })}
        {field("phone", text.phone, { type: "tel", autoComplete: "tel", inputMode: "tel", dir: "ltr", placeholder: text.phoneHint, maxLength: 24 })}
        {field("email", text.email, { type: "email", autoComplete: "email", dir: "ltr", maxLength: 120 })}
        <div>
          <label htmlFor="visit-message" className="label text-gold-dark">{text.message}</label>
          <textarea
            id="visit-message"
            name="message"
            rows={3}
            maxLength={1000}
            value={values.message}
            onChange={(event) => update("message", event.target.value)}
            className="mt-2 w-full border border-ink/40 bg-paper p-4 text-base text-ink outline-none focus:border-ink"
          />
          {errors.message ? <p className="mt-2 text-sm text-[#B3261E]">{text.errors.message}</p> : null}
        </div>
        <div className="flex gap-3 pt-3">
          <button type="button" onClick={() => setStep(0)} className="button-ink"><Arrow back /> {text.back}</button>
          <button type="button" onClick={goNext} className="button-ink">{text.next} <Arrow /></button>
        </div>
      </fieldset>

      <fieldset hidden={step !== 2} className="mt-9">
        <legend className="title-3">{text.confirmTitle}</legend>
        <dl className="mt-5 divide-y divide-ink/15 border-y border-ink/15">
          {[
            [text.visit, values.date ? `${fullDay(values.date)}${lang === "ar" ? "، " : ", "}${values.time}` : ""],
            [text.name, values.name],
            [text.phone, values.phone],
            ...(values.email ? [[text.email, values.email]] : []),
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
              <dt className="text-soft">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        {state.status === "too_many" || state.status === "failed" ? (
          <p role="alert" className="mt-5 text-[#B3261E]">
            {state.status === "too_many" ? text.errors.tooMany : text.errors.failed}{" "}
            {phones.map((phone) => (
              <a key={phone.href} href={phone.href} dir="ltr" className="me-3 underline underline-offset-4">{phone.display}</a>
            ))}
          </p>
        ) : null}
        <div className="mt-8 flex gap-3">
          <button type="button" onClick={() => setStep(1)} className="button-ink"><Arrow back /> {text.back}</button>
          <SendButton label={text.send} busy={text.sending} />
        </div>
      </fieldset>

      <p className="mt-8 text-sm text-soft">{text.note}</p>

      {/* Controlled by React: a hidden field set from outside is reset at React's next render. */}
      <div hidden>
        <input type="hidden" name="language" value={lang} />
        {["started", "page", "referrer", ...SOURCE_KEYS].map((name) => (
          <input key={name} type="hidden" name={name} value={meta[name] ?? ""} />
        ))}
        {/* A field people never see; bots that fill it in are ignored. */}
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
    </form>
  );
}

function SendButton({ label, busy }: { label: string; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className="button-gold disabled:opacity-60">
      {pending ? busy : label} <Arrow />
    </button>
  );
}
