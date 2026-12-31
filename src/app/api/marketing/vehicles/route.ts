import { getPublicVehicles } from "@/features/marketing/lib/landing-api";
import { marketingJsonResponse } from "@/server/modules/landing/lib/marketing-route-cache";

export const revalidate = 60;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const category = url.searchParams.get("category") ?? undefined;
  const search = url.searchParams.get("search") ?? undefined;
  const budgetRaw = url.searchParams.get("budget");
  const budget =
    budgetRaw != null && budgetRaw !== "" ? Number(budgetRaw) : undefined;

  try {
    const data = await getPublicVehicles({
      category,
      search,
      budget: Number.isFinite(budget) ? budget : undefined,
    });
    return marketingJsonResponse(data);
  } catch {
    return marketingJsonResponse({ items: [], total: 0 }, { status: 502 });
  }
}