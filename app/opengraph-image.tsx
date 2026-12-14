import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "Tevanza — The Craftsmanship You Deserve";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({
    "eyebrow": "Web design & development",
    "title": [
      "The",
      "craftsmanship",
      "you deserve."
    ],
    "subtitle": "Two founders, a structured process and clear accountability, from first discussion to handover.",
    "variant": "home"
  });
}
