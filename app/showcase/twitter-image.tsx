import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "Tevanza showcase — live client websites";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({
    "eyebrow": "Showcase",
    "title": [
      "Made to inspire.",
      "Designed to",
      "perform."
    ],
    "subtitle": "Websites we designed and built for real clients, online right now.",
    "variant": "showcase"
  });
}
