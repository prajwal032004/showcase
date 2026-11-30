import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#FDF6E1", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="110" height="110" viewBox="0 0 48 48">
          <rect x="2" y="4" width="44" height="12" rx="1.5" fill="#22396F" />
          <rect x="2" y="18" width="14" height="12" rx="1.5" fill="#5B7DC4" />
          <rect x="2" y="32" width="30" height="12" rx="1.5" fill="#8A96B4" />
          <circle cx="40" cy="38" r="6" fill="#22396F" />
        </svg>
      </div>
    ),
    size
  );
}
