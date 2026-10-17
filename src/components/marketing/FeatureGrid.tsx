import { Reveal } from "@/components/motion/Reveal";

export interface Feature {
  title: string;
  body: string;
  /** Short factual stat shown at the foot of the card, e.g. "Up to 100 pages per scan". */
  metric: string;
}

/**
 * Feature cards with a hard number under each. The metric is the point: a
 * claim with a figure attached reads as a product decision, a claim without
 * one reads as marketing. Laid out as a ruled grid rather than floating
 * cards, so six of them read as one considered set.
 */
export function FeatureGrid({ features }: { features: Feature[] }) {
  return (
    <Reveal>
      <div className="mt-12 grid overflow-hidden rounded-lg border border-line bg-line shadow-sm [gap:1px] md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.title} className="flex flex-col bg-surface p-8">
            <h3 className="text-lg font-semibold text-ink">{feature.title}</h3>
            <p className="mt-3 flex-1 text-sm leading-6 text-ink/70">{feature.body}</p>
            <p className="mt-6 text-sm font-medium text-rust-deep">{feature.metric}</p>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
