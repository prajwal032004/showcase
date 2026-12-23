import type { Estimate } from "./estimator";

/** A project plan as plain text, ready to paste into the enquiry form. */
export function planText(est: Estimate, description: string) {
  return [
    description.trim(),
    "",
    `Project plan: ${est.summary}`,
    `Pages (around ${est.pageCount}): ${est.pages.join(", ")}`,
    est.features.length ? `Features: ${est.features.map((f) => f.label).join(", ")}` : null,
    `Timeline: about ${est.weeks[0]}–${est.weeks[1]} weeks (${est.phases.map((p) => `${p.label} ~${p.days}d`).join(", ")})`,
    `Scope: ${est.tier} (${est.complexityLabel.toLowerCase()} build)`,
    `Shapes the quote: ${est.drivers.join("; ")}`,
  ]
    .filter((l) => l !== null)
    .join("\n");
}
