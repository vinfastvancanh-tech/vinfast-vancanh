"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";

const LOGO_SRC = "/assets/logo-vinvc.png";
const LOGO_WIDTH = 1024;
const LOGO_HEIGHT = 200;

export function SiteBrand({
  className,
  priority,
  onNavigate,
}: {
  className?: string;
  priority?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href="/"
      aria-label="VinFast Vân Canh — về trang chủ"
      className={cn("inline-block shrink-0", className)}
      onClick={() => onNavigate?.()}
    >
      <Image
        src={LOGO_SRC}
        alt="VinFast Vân Canh"
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        sizes="(max-width: 639px) 164px, 185px"
        className="h-8 w-auto sm:h-9"
        priority={priority}
      />
    </Link>
  );
}