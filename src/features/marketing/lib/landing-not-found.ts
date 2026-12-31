import { notFound } from "next/navigation";
import { isLandingApiNotFound } from "@/features/marketing/lib/landing-api-error";

/** Gọi `notFound()` khi public API trả 404; ném lại lỗi khác. */
export function notFoundIfLandingMissing(error: unknown): never {
  if (isLandingApiNotFound(error)) notFound();
  throw error;
}