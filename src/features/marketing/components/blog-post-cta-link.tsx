import Link from "next/link";
import type { ReactNode } from "react";

const className =
  "font-semibold text-[#075bc7] underline underline-offset-2";

export function BlogPostCtaLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  if (/^https?:\/\//i.test(href)) {
    return (
      <a
        href={href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}