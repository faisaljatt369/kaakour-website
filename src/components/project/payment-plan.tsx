import type { Dictionary } from "@/i18n/dictionaries/en";

type PaymentPlanProps = {
  text: Dictionary["payment"];
  // Opens a WhatsApp chat with sales: prices and terms are only given there.
  request: { href: string; label: string };
};

// The payment plan in two large figures beside the explanation. No prices: those come from sales.
export function PaymentPlan({ text, request }: PaymentPlanProps) {
  return (
    <section aria-labelledby="payment-title" className="grid bg-night text-cream lg:grid-cols-[7fr_5fr]">
      <div className="wide flex flex-col justify-center py-14 lg:py-20">
        <p className="eyebrow text-gold">{text.eyebrow}</p>
        <h2 id="payment-title" className="title-1 mt-5 max-w-xl">{text.title}</h2>
        <p className="mt-4 max-w-xl text-cream/80">{text.text}</p>
        <a href={request.href} className="button-gold mt-8 self-start max-sm:w-full">{request.label}</a>
      </div>
      <dl className="grid grid-cols-2 border-t border-gold/25 lg:grid-cols-1 lg:border-t-0 lg:border-s">
        {[
          { value: text.down, label: text.downLabel },
          { value: text.term, label: text.termLabel },
        ].map((item) => (
          <div key={item.label} className="flex flex-col-reverse justify-end gap-3 px-6 py-10 not-first:border-s not-first:border-gold/25 lg:justify-center lg:px-14 lg:not-first:border-s-0 lg:not-first:border-t">
            <dt className="max-w-56 text-sm text-cream/75">{item.label}</dt>
            <dd className="font-serif text-[3.5rem] leading-none text-gold lg:text-[4.5rem]">
              <bdi dir="ltr">{item.value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
