"use client";

import { vehicleCardSizes } from "@/features/marketing/lib/vehicle-card-sizes";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { FadeIn } from "@/features/shared/components/motion/fade-in";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { VehiclePublic } from "@/features/marketing/lib/landing-api-types";
import { useLandingVehiclesQuery } from "@/features/marketing/hooks/use-landing-queries";
import { vehicleIncludedEnergyLabel } from "@/features/vehicles/lib/vehicle-power-source";
import { formatVnd } from "@/features/shared/lib/format";
import { isExternalHttpUrl, vehiclePdpPath } from "@/features/vehicles/lib/vehicle-detail-link";
import { useDebouncedValue } from "@/features/shared/hooks/use-debounced-value";
import { pickHeroImage, shortColorLabel } from "@/features/vehicles/lib/vehicle-colors";
import { Skeleton } from "@/components/ui/skeleton";

const categories = ["all", "Phổ thông", "Trung cấp", "Cao cấp"] as const;

type DetailColorOption = VehiclePublic["colorVariants"][number] & {
  selectId: string;
};

function detailColorOptions(
  variants: VehiclePublic["colorVariants"],
): DetailColorOption[] {
  return variants.map((c, i) => ({
    ...c,
    selectId: `${c.id}__${c.sort ?? i}`,
  }));
}

function DetailColorSwatchList({
  options,
  activeSelectId,
  onSelect,
}: {
  options: DetailColorOption[];
  activeSelectId: string;
  onSelect: (selectId: string) => void;
}) {
  return (
    <div
      className="mt-2 flex flex-wrap gap-2 sm:gap-2.5"
      role="listbox"
      aria-label="Chọn màu xe"
    >
      {options.map((c) => {
        const isActive = c.selectId === activeSelectId;
        const displayLabel = shortColorLabel(c.label);
        return (
          <button
            key={c.selectId}
            type="button"
            role="option"
            aria-selected={isActive}
            aria-label={displayLabel}
            title={displayLabel}
            onClick={() => onSelect(c.selectId)}
            className={cn(
              "cursor-pointer rounded-full p-0.5 transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
              isActive && "ring-2 ring-primary ring-offset-2",
            )}
          >
            <span
              className="block size-9 rounded-full border border-black/10 shadow-inner sm:size-10"
              style={{ backgroundColor: c.colorCode ?? "#9AA0A6" }}
            />
          </button>
        );
      })}
    </div>
  );
}

function CatalogDetailImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="relative mx-auto w-full max-w-full overflow-hidden rounded-md bg-gradient-to-br from-[#e8eef6] to-[#f8fafc]"
      style={{ aspectRatio: "480 / 280", maxHeight: "min(42vh, 360px)" }}
    >
      <Skeleton
        aria-hidden
        className={cn(
          "absolute inset-0 rounded-md",
          loaded && "pointer-events-none opacity-0",
        )}
      />
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 720px"
        className={cn(
          "object-contain p-3 transition-opacity duration-300",
          loaded ? "opacity-100" : "opacity-0",
        )}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}

const CATALOG_PAGE_SIZE = 12;

export function VehicleCatalog({
  initialVehicles = [],
  initialSearch = "",
}: {
  initialVehicles?: VehiclePublic[];
  initialSearch?: string;
}) {
  const { data: vehiclesData } = useLandingVehiclesQuery();
  const sourceVehicles = vehiclesData?.items ?? initialVehicles;
  const [cat, setCat] = useState<(typeof categories)[number]>("all");
  const [query, setQuery] = useState(initialSearch);
  const debouncedQuery = useDebouncedValue(query, 300);
  const [budget, setBudget] = useState("999");
  const [detail, setDetail] = useState<VehiclePublic | null>(null);
  const [detailColorId, setDetailColorId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(CATALOG_PAGE_SIZE);

  const detailColors = useMemo(
    () => (detail ? detailColorOptions(detail.colorVariants) : []),
    [detail],
  );

  const consultAfterClose = useRef<string | null>(null);

  function consultVehicle(id: string) {
    window.dispatchEvent(new CustomEvent("vf:consult-vehicle", { detail: id }));
    const section = document.getElementById("tuvan");
    if (!section) return;
    if (location.hash !== "#tuvan") history.pushState(null, "", "#tuvan");
    section.scrollIntoView({ block: "start" });
  }

  function openDetail(v: VehiclePublic) {
    setDetail(v);
    const options = detailColorOptions(v.colorVariants);
    const defaultVariant =
      options.find((c) => c.id === v.defaultColorId) ?? options[0];
    setDetailColorId(defaultVariant?.selectId ?? null);
  }

  const detailImage =
    detailColors.find((c) => c.selectId === detailColorId)?.imageSrc ??
    detail?.heroImage;

  const filtered = useMemo(() => {
    const b = Number(budget);
    return sourceVehicles.filter((v) => {
      if (cat !== "all" && v.category !== cat) return false;
      if (
        debouncedQuery &&
        !v.name.toLowerCase().includes(debouncedQuery.toLowerCase())
      ) {
        return false;
      }
      const price = v.priceRentBattery ?? v.priceWithBattery;
      if (b < 999 && price > b) return false;
      return true;
    });
  }, [sourceVehicles, cat, debouncedQuery, budget]);

  const visibleVehicles = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <section
      id="xe"
      aria-labelledby="vehicle-catalog-title"
      className="mx-auto max-w-7xl scroll-mt-[calc(var(--site-header-offset,5.5rem)-var(--site-scroll-anchor-nudge))] px-4 py-14 sm:px-6 sm:py-16"
    >
      <FadeIn eager>
        <h2 id="vehicle-catalog-title" className="text-3xl font-bold">
          Chọn xe theo cách của bạn
        </h2>
      </FadeIn>

      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <Button
            key={c}
            type="button"
            variant={cat === c ? "default" : "outline"}
            size="sm"
            onClick={() => { setCat(c); setVisibleCount(CATALOG_PAGE_SIZE); }}
          >
            {c === "all" ? "Tất cả" : c}
          </Button>
        ))}
        <Input
          type="search"
          className="relative z-[1] min-w-[180px] flex-1"
          placeholder="Tìm tên xe..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setVisibleCount(CATALOG_PAGE_SIZE); }}
          aria-label="Tìm tên xe"
          autoComplete="off"
          spellCheck={false}
        />
        <Select value={budget} onValueChange={(value) => { setBudget(value); setVisibleCount(CATALOG_PAGE_SIZE); }}>
          <SelectTrigger className="relative z-0 w-[180px]" aria-label="Ngân sách">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="999">Mọi ngân sách</SelectItem>
            <SelectItem value="15">Dưới 15 triệu</SelectItem>
            <SelectItem value="25">Dưới 25 triệu</SelectItem>
            <SelectItem value="35">Dưới 35 triệu</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        {filtered.length} mẫu xe phù hợp
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visibleVehicles.map((v) => {
          const cardImage =
            v.heroImage ??
            pickHeroImage(v.colorVariants, v.defaultColorId);
          return (
            <article
              key={v.id}
              className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card"
            >
              <div className="relative flex h-[190px] items-center justify-center bg-gradient-to-br from-[#e8eef6] to-[#f8fafc]">
                {cardImage ? (
                  <Image
                    src={cardImage}
                    alt={v.name}
                    width={400}
                    height={190}
                    sizes={vehicleCardSizes(cardImage)}
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <span className="px-4 text-center text-2xl font-black text-[#72829b]">
                    {v.name}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-bold tracking-wide text-[#426895] uppercase">
                  {v.category}
                </span>
                <h3 className="mt-1 text-2xl font-bold">
                  <Link href={vehiclePdpPath(v.slug)} prefetch={false} className="hover:underline">
                    VinFast {v.name}
                  </Link>
                </h3>
                <span className="text-sm text-muted-foreground">Giá từ</span>
                <div className="text-2xl font-extrabold text-primary">
                  {formatVnd(v.priceRentBattery ?? v.priceWithBattery)}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {v.priceRentBattery
                    ? `Kèm pin: ${formatVnd(v.priceWithBattery)} · Giá từ theo phương án thuê pin`
                    : v.catalogOnlyPriceLabel
                      ? "Giá từ"
                      : vehicleIncludedEnergyLabel(v.slug)}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <Link href={vehiclePdpPath(v.slug)} prefetch={false}
                    className={cn(buttonVariants({ variant: "outline" }), "flex-1")}
                    aria-label={`Xem chi tiết VinFast ${v.name}`}>
                    Chi tiết
                  </Link>
                  <Button type="button" variant="outline" className="flex-1"
                    onClick={() => openDetail(v)} aria-label={`Xem nhanh VinFast ${v.name}`}>
                    Xem nhanh
                  </Button>
                  <Link
                    href="#tuvan"
                    onNavigate={(event) => {
                      event.preventDefault();
                      consultVehicle(v.id);
                    }}
                    className={cn(buttonVariants(), "flex-1")}
                  >
                    Tư vấn
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {hasMore ? (
        <nav aria-label="Các mẫu xe còn lại" className="mt-8 rounded-lg border border-border bg-card p-4">
          <h3 className="text-base font-semibold">Xem thêm mẫu xe</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(visibleCount).map((v) => (
              <li key={v.id}>
                <Link href={vehiclePdpPath(v.slug)} prefetch={false} className="text-primary underline underline-offset-2">
                  VinFast {v.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      {hasMore ? (
        <div className="mt-8 flex justify-center">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="min-w-[200px] border-[#e8edf3]"
            onClick={() =>
              setVisibleCount((n) =>
                Math.min(n + CATALOG_PAGE_SIZE, filtered.length),
              )
            }
          >
            Xem thêm xe
          </Button>
        </div>
      ) : null}

      {filtered.length === 0 && (
        <p className="mt-8 text-muted-foreground">Không tìm thấy mẫu xe phù hợp.</p>
      )}

      <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
        <DialogContent
          className="max-h-[92vh] gap-4 overflow-y-auto sm:max-w-2xl lg:max-w-3xl"
          onCloseAutoFocus={(event) => {
            const id = consultAfterClose.current;
            if (!id) return;
            event.preventDefault();
            consultAfterClose.current = null;
            consultVehicle(id);
          }}
        >
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>VinFast {detail.name}</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">{detail.category}</p>
              {detailColors.length > 1 && (
                <div>
                  <Label className="text-xs text-muted-foreground">Màu xe</Label>
                  <DetailColorSwatchList
                    options={detailColors}
                    activeSelectId={
                      detailColorId ?? detailColors[0]?.selectId ?? ""
                    }
                    onSelect={setDetailColorId}
                  />
                </div>
              )}
              <div className="min-h-[200px] w-full shrink-0 sm:min-h-[240px]">
                {detailImage ? (
                  <CatalogDetailImage key={detailImage} src={detailImage} alt={detail.name} />
                ) : (
                  <Skeleton className="h-full min-h-[200px] w-full rounded-md sm:min-h-[240px]" />
                )}
              </div>
              <p>
                {vehicleIncludedEnergyLabel(detail.slug)}:{" "}
                <strong>{formatVnd(detail.priceWithBattery)}</strong>
              </p>
              {detail.priceRentBattery && (
                <p>
                  Thuê pin:{" "}
                  <strong>{formatVnd(detail.priceRentBattery)}</strong>
                </p>
              )}
              {detail.specNote && (
                <p className="text-sm text-muted-foreground">{detail.specNote}</p>
              )}
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
                {detail.vinfastSourceUrl ? (
                  <Button variant="outline" className="sm:flex-1" asChild>
                    {isExternalHttpUrl(detail.vinfastSourceUrl) ? (
                      <a
                        href={detail.vinfastSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Xem thông số
                        <ExternalLink
                          className="size-4 opacity-70"
                          aria-hidden
                        />
                      </a>
                    ) : (
                      <Link href={detail.vinfastSourceUrl}>
                        Xem chi tiết
                      </Link>
                    )}
                  </Button>
                ) : null}
                <Button className="sm:flex-1" asChild>
                  <Link href="#tuvan" onNavigate={(event) => {
                    event.preventDefault();
                    consultAfterClose.current = detail.id;
                    setDetail(null);
                  }}>
                    Tư vấn mẫu xe này
                  </Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}