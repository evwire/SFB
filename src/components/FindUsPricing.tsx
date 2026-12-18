import { pricingViews } from "@/lib/findus-pricing";
import type { FindUsPricing } from "@/lib/types";

/** Per-site rates. Hidden when Tesla did not send a price. */
export default function FindUsPricingBlock({ pricing }: { pricing: FindUsPricing | null }) {
  const present = Boolean(pricing && (pricing.tesla_and_members || pricing.non_tesla || pricing.unspecified));
  const views = present && pricing ? pricingViews(pricing).filter((view) => !view.missing) : [];
  if (!views.length) return null;
  return (
    <section className="findus-pricing" aria-label="Price">
      <h3>Price</h3>
      {views.map((view) => (
        <div className="price-block" key={view.title}>
          <h4 className="price-k">{view.title}</h4>
          {view.energyText && <p className="price-line">{view.energyText}</p>}
          {view.energyRows && view.energyRows.length > 0 && (
            <ul className="price-lines">
              {view.energyRows.map((row, index) => (
                <li key={`${row.when ?? "rate"}-${index}`}>
                  {row.when && <span className="when">{row.when}</span>}
                  <span>{row.amount}</span>
                </li>
              ))}
            </ul>
          )}
          {view.congestion && <p className="price-line">{view.congestion}</p>}
          {view.other.map((line) => (
            <p className="price-line" key={line}>{line}</p>
          ))}
        </div>
      ))}
    </section>
  );
}
