import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { rootMetadataBase } from "@/features/marketing/lib/seo-metadata";
import "./globals.css";

export const metadata: Metadata = rootMetadataBase();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}