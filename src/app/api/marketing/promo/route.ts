import { getPublicPromo } from "@/features/marketing/lib/landing-api";
import { marketingJsonResponse } from "@/server/modules/landing/lib/marketing-route-cache";

export const revalidate = 60;

export async function GET() {
  try {
    const data = await getPublicPromo();
    return marketingJsonResponse(data);
  } catch {
    return marketingJsonResponse(null, { status: 502 });
  }
}