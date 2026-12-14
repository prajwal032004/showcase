"use client";

export const PREVIEW_EVENT = "tevanza:project-preview";

export function openProjectPreview(slug: string) {
  window.dispatchEvent(new CustomEvent<string>(PREVIEW_EVENT, { detail: slug }));
}
