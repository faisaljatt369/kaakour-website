import { FaqMotion } from "@/components/faq-motion";
import type { Dictionary } from "@/i18n/dictionaries/en";

type FaqProps = { text: Dictionary["faq"] };

// Two columns of questions on night; every answer opens without script, and slides with it.
export function Faq({ text }: FaqProps) {
  const half = Math.ceil(text.items.length / 2);
  const columns = [text.items.slice(0, half), text.items.slice(half)];

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-night pt-18 text-cream lg:pt-28">
      <div className="wide">
        <p className="eyebrow text-gold">{text.title}</p>
        <h2 id="faq-title" className="title-1 mt-5">{text.heading}</h2>
        <div className="mt-8 grid lg:mt-11 lg:grid-cols-2 lg:gap-x-18">
          {columns.map((column, index) => (
            <div key={index}>
              {column.map((item) => (
                <details key={item.q} className="faq-item">
                  <summary>{item.q}</summary>
                  <p className="max-w-xl pb-6 text-[0.9375rem] text-cream/80">{item.a}</p>
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
      <FaqMotion />
    </section>
  );
}
