import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { markSvg } from "@/lib/brand";
import { site, offer } from "@/lib/site";
import { founders } from "@/lib/founders";

/**
 * ─────────────────────────────────────────────────────────────
 *  Social preview (Open Graph) images — 1200 × 630.
 *  One shared layout, a unique illustration per page.
 * ─────────────────────────────────────────────────────────────
 */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const C = {
  deep: "#161616",
  graphite: "#3C3A3E",
  stone: "#6B6A6C",
  mist: "#C9C7CC",
  fog: "#EEEDE8",
  lav: "#F7F6F2",
  paper: "#FFFFFF",
  ink: "#171717",
  ember: "#FF6436",
};

/** The site's own typefaces (see assets/fonts/OFL.txt): Anton for titles, Inter Tight for the rest. */
const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

export type OgVariant = "home" | "about" | "services";

type OgProps = {
  eyebrow: string;
  title: string[];
  subtitle: string;
  variant: OgVariant;
};


function Mark({ size = 40 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img width={size} height={size} alt="" src={`data:image/svg+xml;utf8,${encodeURIComponent(markSvg({ tone: "dark" }))}`} />
  );
}

function Art({ variant }: { variant: OgVariant }) {
  if (variant === "home") {
    return (
      <div style={{ display: "flex", marginTop: 30 }}>
        <Mark size={430} />
      </div>
    );
  }
  if (variant === "about") {
    return (
      <div style={{ width: 500, height: 470, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", position: "relative" }}>
        <div style={{ display: "flex" }}>
          {founders.map((f, i) => (
            <div
              key={f.name}
              style={{
                width: 190,
                height: 190,
                borderRadius: 999,
                marginLeft: i ? -36 : 0,
                border: `8px solid ${C.graphite}`,
                background: i ? C.mist : C.fog,
                color: C.ink,
                fontFamily: "Anton",
                fontSize: 76,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 30px 60px -20px rgba(0,0,0,.45)",
              }}
            >
              {f.initials}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 28, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          {founders.map((f) => (
            <div key={f.name} style={{ display: "flex", fontSize: 26, color: C.lav }}>
              {f.name}
            </div>
          ))}
          <div style={{ display: "flex", marginTop: 6, fontSize: 18, color: C.mist, letterSpacing: 2 }}>CO-FOUNDERS</div>
        </div>
      </div>
    );
  }
  if (variant === "services") {
    return (
      <div style={{ width: 470, display: "flex", flexDirection: "column", background: C.lav, color: C.ink, padding: 40, boxShadow: "0 40px 90px -30px rgba(0,0,0,.7)" }}>
        <div style={{ display: "flex", fontSize: 34, letterSpacing: -1 }}>With every website</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 24, gap: 16 }}>
          {offer.stages.slice(1).map((b) => (
            <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24 }}>
              <span style={{ display: "flex", width: 10, height: 10, borderRadius: 9, background: C.ember }} />
              {b.label}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export async function renderOg({ eyebrow, title, subtitle, variant }: OgProps) {
  const longest = Math.max(...title.map((t) => t.length));
  const titleSize = longest > 16 ? 72 : longest > 11 ? 98 : 112;
  const [anton, interTight] = await Promise.all([font("Anton-Regular.ttf"), font("InterTight-Medium.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(180deg, #161616 0%, #161616 30%, #3C3A3E 75%, #5F5D63 100%)",
          fontFamily: "Inter Tight",
          color: C.lav,
        }}
      >
        {/* Left: copy */}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", width: 660, padding: "54px 0 50px 64px" }}>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontFamily: "Anton", fontSize: 40, lineHeight: 1 }}>{site.wordmark}</div>
            <div style={{ display: "flex", width: 9, height: 9, borderRadius: 9, background: C.ember, marginLeft: 6, marginBottom: 1 }} />
          </div>

          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              marginTop: 44,
              padding: "6px 12px",
              fontSize: 17,
              letterSpacing: 1,
              border: "1px solid rgba(255,255,255,.22)",
              background: "rgba(255,255,255,.07)",
            }}
          >
            {eyebrow.toUpperCase()}
          </div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: 20, fontFamily: "Anton", fontSize: titleSize, lineHeight: 1.08 }}>
            {title.map((l) => (
              <div key={l} style={{ display: "flex", whiteSpace: "nowrap" }}>
                {l.toUpperCase()}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", marginTop: "auto", fontSize: 23, lineHeight: 1.4, letterSpacing: -0.3, color: C.lav, maxWidth: 540 }}>{subtitle}</div>
        </div>

        {/* Right: illustration */}
        <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center", paddingRight: 40 }}>
          <Art variant={variant} />
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Inter Tight", data: interTight, weight: 500, style: "normal" },
        { name: "Anton", data: anton, weight: 400, style: "normal" },
      ],
    }
  );
}
