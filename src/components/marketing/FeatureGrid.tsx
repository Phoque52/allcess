import { Reveal } from "@/components/motion/Reveal";
import { HoverPanel } from "@/components/motion/HoverPanel";

export interface Feature {
  title: string;
  body: string;
  /** Short factual stat shown under the card, e.g. "40 PAGES PER SCAN". */
  metric: string;
}

/**
 * Numbered feature cards with a hard number under each. The metric is the
 * point: a claim with a figure attached reads as a product decision, a claim
 * without one reads as marketing.
 */
export function FeatureGrid({ features }: { features: Feature[] }) {
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-2">
      {features.map((feature, i) => (
        <Reveal key={feature.title} delay={i * 0.06} from={i % 2 === 0 ? "left" : "right"}>
          <HoverPanel className="h-full rounded-lg border border-line bg-surface p-6 shadow-sm">
            <p className="font-mono text-xs text-ink/60">
              {String(i + 1).padStart(2, "0")} / {String(features.length).padStart(2, "0")}
            </p>
            <h3 className="mt-3 font-semibold">{feature.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">{feature.body}</p>
            <p className="mt-4 border-t border-line pt-3 font-mono text-xs uppercase tracking-wide text-rust-deep">
              {feature.metric}
            </p>
          </HoverPanel>
        </Reveal>
      ))}
    </div>
  );
}
