"use client";

import { emptyInquiry, formatText, type Inquiry } from "@/lib/inquiry";
import type { Estimate } from "./estimator";

export const DRAFT_KEY = "crafto-inquiry-draft";
export const DRAFT_EVENT = "crafto:draft-updated";

/** Merge an AI project plan into the contact-form draft (kept in sessionStorage only). */
export function applyEstimateToDraft(est: Estimate, description: string) {
  let draft: Inquiry = emptyInquiry;
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (raw) draft = { ...emptyInquiry, ...JSON.parse(raw) };
  } catch {}
  const summary = [
    formatText(description),
    "",
    `Project plan: ${est.summary}`,
    `Suggested pages: ${est.pages.join(", ")}`,
    est.features.length ? `Features: ${est.features.map((f) => f.label).join(", ")}` : "",
    `Suggested timeline: about ${est.weeks[0]}–${est.weeks[1]} weeks`,
  ]
    .filter((l) => l !== null)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
  const next: Inquiry = {
    ...draft,
    type: est.type,
    size: est.sizeOption,
    timeline: est.timelineOption,
    description: summary,
  };
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new CustomEvent(DRAFT_EVENT));
}
