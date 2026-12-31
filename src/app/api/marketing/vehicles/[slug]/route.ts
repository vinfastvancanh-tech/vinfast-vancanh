import { getPublicVehicleBySlug } from "@/features/marketing/lib/landing-api";
import { marketingJsonResponse } from "@/server/modules/landing/lib/marketing-route-cache";

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { slug } = await params;
  try {
    const data = await getPublicVehicleBySlug(slug);
    return marketingJsonResponse(data);
  } catch {
    return marketingJsonResponse({ error: "not_found" }, { status: 404 });
  }
}