import type { Metadata } from "next";
import { MarketingNotFoundView } from "@/features/marketing/components/marketing-not-found-view";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
};

export default function MarketingNotFound() {
  return <MarketingNotFoundView />;
}