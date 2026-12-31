import { Hono } from "hono";
import fs from "fs/promises";
import path from "path";
import { resolveLocalMediaFile } from "@/server/media/local-paths";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function guessContentType(filePath: string): string {
  return MIME[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
}

export const mediaRouter = new Hono().get("/*", async (c) => {
  const subPath = c.req.path.replace(/^.*\/media\/?/, "");
  if (!subPath) {
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  }

  const abs = resolveLocalMediaFile(subPath);
  if (!abs) {
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  }

  try {
    const stat = await fs.stat(abs);
    if (!stat.isFile()) {
      return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
    }
    const body = await fs.readFile(abs);
    const cacheControl =
      process.env.MEDIA_PROXY_CACHE_CONTROL?.trim() ||
      "public, max-age=31536000, immutable";

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": guessContentType(abs),
        "Content-Length": String(body.length),
        "Cache-Control": cacheControl,
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  }
});