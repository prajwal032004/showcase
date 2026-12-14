import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "About Tevanza — meet the founders";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({
    "eyebrow": "About the studio",
    "title": [
      "Two founders.",
      "One standard:",
      "craftsmanship."
    ],
    "subtitle": "A founder-led studio where you work directly with the founders who design and build your site.",
    "variant": "about"
  });
}
