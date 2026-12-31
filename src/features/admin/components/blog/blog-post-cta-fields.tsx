"use client";

import { Link2 } from "lucide-react";
import {
  DEFAULT_BLOG_CTA_LABEL,
  DEFAULT_BLOG_LINK_HREF,
} from "@/features/contact/lib/contact-link";

/** CTA cuối bài — giá trị cố định (đại lý /#lienhe). */
export function BlogPostCtaFields() {
  return (
    <section className="rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5">
      <div className="flex items-start gap-2">
        <Link2 className="mt-0.5 size-4 shrink-0 text-[#075bc7]" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1a2332]">Link cuối bài</p>
          <p className="mt-1 text-sm text-[#536278]">
            <span className="font-medium text-[#1a2332]">
              {DEFAULT_BLOG_CTA_LABEL}
            </span>
            <span className="mx-1.5 text-[#c5cdd8]">→</span>
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[13px] text-[#1a2332]">
              {DEFAULT_BLOG_LINK_HREF}
            </code>
          </p>
        </div>
      </div>
    </section>
  );
}