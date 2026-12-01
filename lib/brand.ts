/**
 * ─────────────────────────────────────────────────────────────
 *  THE CRAFTO MARK — "C." on a 48 × 48 grid.
 *  A thick geometric C made of two pieces joined by a diagonal
 *  seam (a craftsman's joint), finished with a gold full stop
 *  sitting on its baseline (crafto.in). Every logo, icon, loader
 *  and social image draws from these values.
 * ─────────────────────────────────────────────────────────────
 */
export const MARK = {
  viewBox: "0 0 48 48",
  stroke: 9.5,
  /** Upper piece: from the top opening round to the seam (stroked, butt caps) */
  top: "M31.04 16A13 13 0 0 0 9.96 31.18",
  /** Lower piece: from the seam round to the bottom opening */
  bottom: "M10.63 32.09A13 13 0 0 0 31.04 32",
  dot: { cx: 40.4, cy: 37.15, r: 4.6 },
} as const;

export const MARK_COLORS = {
  /** On light backgrounds */
  light: { top: "#22396F", bottom: "#0D1C42", dot: "#C9A24E" },
  /** On dark (midnight / navy) backgrounds */
  dark: { top: "#FDF6E1", bottom: "#BFC6D6", dot: "#E2C276" },
} as const;

/** The mark as a standalone SVG string (favicons, canvases, emails). */
export function markSvg({ tone = "light", size = 48, background }: { tone?: keyof typeof MARK_COLORS; size?: number; background?: string } = {}) {
  const c = MARK_COLORS[tone];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${MARK.viewBox}">${
    background ? `<rect width="48" height="48" rx="10.5" fill="${background}"/>` : ""
  }<path d="${MARK.top}" fill="none" stroke="${c.top}" stroke-width="${MARK.stroke}"/><path d="${MARK.bottom}" fill="none" stroke="${c.bottom}" stroke-width="${MARK.stroke}"/><circle cx="${MARK.dot.cx}" cy="${MARK.dot.cy}" r="${MARK.dot.r}" fill="${c.dot}"/></svg>`;
}
