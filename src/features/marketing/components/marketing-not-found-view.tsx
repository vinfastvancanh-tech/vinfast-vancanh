"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";

export function MarketingNotFoundView() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const focusSearch = useCallback(() => {
    document.getElementById("marketing-not-found-search")?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      focusSearch();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusSearch]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      router.push(`/?q=${encodeURIComponent(q)}#xe`);
      return;
    }
    router.push("/#xe");
  }

  return (
    <Empty className="mx-auto min-h-[min(70vh,640px)] max-w-2xl border-0 bg-gradient-to-b from-muted/30 to-transparent py-16 md:py-20">
      <EmptyHeader className="max-w-md">
        <EmptyMedia variant="icon">
          <SearchIcon aria-hidden />
        </EmptyMedia>
        <h1 className="text-2xl font-bold sm:text-3xl">
          Không tìm thấy trang
        </h1>
        <EmptyDescription className="text-base">
          Đường dẫn không tồn tại, xe hoặc bài viết có thể đã được gỡ. Thử tìm
          xe bên dưới hoặc quay về trang chủ.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="max-w-md">
        <form onSubmit={onSubmit} className="w-full">
          <InputGroup className="h-11 sm:w-full">
            <InputGroupInput
              id="marketing-not-found-search"
              type="search"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên xe VinFast..."
              aria-label="Tìm xe trong danh mục"
              autoComplete="off"
            />
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <Kbd title="Phím tắt: /">/</Kbd>
            </InputGroupAddon>
          </InputGroup>
        </form>
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="submit" size="sm">
            Tìm xe
          </Button>
          <Button type="button" asChild size="sm" variant="outline">
            <Link href="/">Về trang chủ</Link>
          </Button>
          <Button type="button" asChild size="sm" variant="outline">
            <Link href="/tin-tuc">Tin tức</Link>
          </Button>
        </div>
        <EmptyDescription>
          Cần tư vấn?{" "}
          <Link href="/#lienhe">Liên hệ đại lý VinFast Vân Canh</Link>
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  );
}