import { getPublicBlog } from "@/features/marketing/lib/landing-api";
import { marketingJsonResponse } from "@/server/modules/landing/lib/marketing-route-cache";

export const revalidate = 60;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const limit = Math.min(
    48,
    Math.max(1, Number(url.searchParams.get("limit") ?? 12) || 12),
  );
  const offset = Math.max(0, Number(url.searchParams.get("offset") ?? 0) || 0);

  try {
    const data = await getPublicBlog(limit, offset);
    return marketingJsonResponse(data);
  } catch {
    return marketingJsonResponse(
      { items: [], total: 0, limit, offset },
      { status: 502 },
    );
  }
}