import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "Crafto — The Craftsmanship You Deserve";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({
    "eyebrow": "crafto.in · Web design & development",
    "title": [
      "The",
      "craftsmanship",
      "you deserve."
    ],
    "accent": 1,
    "subtitle": "Custom, high-performance websites designed and built to turn visitors into customers.",
    "variant": "home"
  });
}
