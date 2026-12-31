import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement } from "react";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

// Render once at build time. Use the dealer's own logo at its native ratio.
export async function GET() {
  const logo = await readFile(join(process.cwd(), "public/assets/logo-vinvc.png"));
  return new ImageResponse(
    createElement("div", {
      style: {
        display: "flex", width: "100%", height: "100%",
        alignItems: "center", justifyContent: "center",
        background: "white", borderBottom: "16px solid #426895",
      },
    }, createElement("img", {
      src: "data:image/png;base64," + logo.toString("base64"),
      width: 896, height: 175, alt: "",
    })),
    { width: 1200, height: 630 },
  );
}
