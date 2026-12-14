/**
 * ─────────────────────────────────────────────────────────────
 *  THE TEVANZA MARK — "T." on a 48 × 48 grid.
 *  A crossbar and a stem, cut square and separated by a fine
 *  joint, finished with the ember full stop from the wordmark.
 *  Every logo, icon, loader and social image draws from these values.
 * ─────────────────────────────────────────────────────────────
 */
export const EMBER = "#FF6436";

export const MARK = {
  viewBox: "0 0 48 48",
  stroke: 9.5,
  /** Crossbar, left to right (stroked, butt caps) */
  top: "M6 13H34",
  /** Stem, from the joint down to the baseline */
  bottom: "M20 19V41.5",
  dot: { cx: 35.5, cy: 36.9, r: 4.6 },
} as const;

export const MARK_COLORS = {
  /** On light backgrounds */
  light: { top: "#161616", bottom: "#3C3A3E", dot: EMBER },
  /** On dark backgrounds */
  dark: { top: "#F7F6F2", bottom: "#C9C7CC", dot: EMBER },
} as const;

/** The mark as a standalone SVG string (favicons, canvases, emails). */
export function markSvg({ tone = "light", size = 48, background }: { tone?: keyof typeof MARK_COLORS; size?: number; background?: string } = {}) {
  const c = MARK_COLORS[tone];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${MARK.viewBox}">${
    background ? `<rect width="48" height="48" rx="10.5" fill="${background}"/>` : ""
  }<path d="${MARK.top}" fill="none" stroke="${c.top}" stroke-width="${MARK.stroke}"/><path d="${MARK.bottom}" fill="none" stroke="${c.bottom}" stroke-width="${MARK.stroke}"/><circle cx="${MARK.dot.cx}" cy="${MARK.dot.cy}" r="${MARK.dot.r}" fill="${c.dot}"/></svg>`;
}
