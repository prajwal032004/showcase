import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "Crafto web design services";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({
    "eyebrow": "Services",
    "title": [
      "Everything you need",
      "to launch a website",
      "worth remembering."
    ],
    "accent": 2,
    "subtitle": "Static websites: design, development, landing pages and revamps, planned and quoted around your project.",
    "variant": "services"
  });
}
