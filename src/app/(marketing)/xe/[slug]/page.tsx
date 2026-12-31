import { vehiclePowerSourceLabel, vehicleIncludedEnergyLabel } from "@/features/vehicles/lib/vehicle-power-source";
import { warrantyContentForVehicle } from "@/features/vehicles/lib/vehicle-pdp-warranty-content";
import { notFound } from "next/navigation";
import { VehiclePdpHeroBanner } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-hero-banner";
import { VehiclePdpHeroTagline } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-hero-tagline";
import { VehiclePdpProductSummary } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-product-summary";
import { VehiclePdpFeatures } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-features";
import { VehiclePdpHighlights } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-highlights";
import { DEALER_GUIDE_SLUGS, VehicleDealerGuides } from "@/features/marketing/components/vehicle-pdp/vehicle-dealer-guides";
import { createDealerGuideLoader } from "@/server/modules/blog/lib/dealer-guides";
import { blogRepository } from "@/server/modules/blog/repositories/blog.repository";
import { VehiclePdpLeadFooter } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-lead-footer";
import { VehiclePdpPageMeta } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-page-meta";
import { JsonLdVehicleProduct } from "@/features/seo/components/json-ld";
import { buildSeoMetadata } from "@/features/marketing/lib/seo-metadata";
import { VehiclePdpSpecs } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-specs";
import { VehiclePdpWarranty } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-warranty";
import { getPublicVehicleBySlug } from "@/features/marketing/lib/landing-api";
import { notFoundIfLandingMissing } from "@/features/marketing/lib/landing-not-found";
import { resolveVehiclePdpHero } from "@/features/vehicles/lib/resolve-vehicle-pdp-hero";
import { readPublicStockColors } from "@/server/modules/vehicle/lib/inventory-availability";
import { mergePdpProductSummary } from "@/server/modules/vehicle/repositories/vehicle-pdp-summary.repository";

export const dynamic = "force-dynamic";

const getDealerGuides = createDealerGuideLoader(() =>
  blogRepository.listPublishedLinks(DEALER_GUIDE_SLUGS),
);

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  try {
    const vehicle = await getPublicVehicleBySlug(slug);
    const title = `VinFast ${vehicle.name}`;
    const specs = vehicle.specNote?.split("\n").map((line) => line.trim()).filter(Boolean).slice(0, 2).join(". ");
    const description = `VinFast ${vehicle.name} tại VinFast Vân Canh, Hà Nội. ${specs ? specs + ". " : ""}Xem giá, thông số và tư vấn tại đại lý 3S.`.replace(/\s+/g, " ").slice(0, 200);
    return buildSeoMetadata({
      title,
      description,
      pathname: `/xe/${slug}`,
      ogImage: vehicle.heroImage,
    });
  } catch (error) {
    notFoundIfLandingMissing(error);
  }
}

export default async function VehiclePdpPage({ params }: PageProps) {
  const { slug } = await params;

  let vehicle;
  try {
    vehicle = await getPublicVehicleBySlug(slug);
  } catch (error) {
    notFoundIfLandingMissing(error);
  }

  const summary = vehicle.pdpSummary
    ? mergePdpProductSummary(null, vehicle.pdpSummary)
    : null;
  const features = vehicle.pdpFeatures ?? null;
  const highlights = vehicle.pdpHighlights ?? null;
  const specs = vehicle.pdpSpecs ?? null;
  const resolvedHero = resolveVehiclePdpHero({
    slug,
    heroImage: vehicle.heroImage,
    colorVariants: vehicle.colorVariants,
  });
  if (!resolvedHero) {
    notFound();
  }

  const guides = getDealerGuides();
  const stock = await readPublicStockColors(slug);
  const checkedAt = stock ? new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short", hourCycle: "h23",
  }).format(new Date(stock.observedAt)) : null;

  const pdpOgImage =
    vehicle.heroImage ?? resolvedHero.vehicleImageDesktopSrc ?? resolvedHero.vehicleImageSrc;

  return (
    <>
      <JsonLdVehicleProduct
        slug={slug}
        name={vehicle.name}
        description={vehicle.specNote}
        imageSrc={pdpOgImage}
        priceWithBattery={summary ? vehicle.priceWithBattery : undefined}
        catalogOnlyPriceLabel={vehicle.catalogOnlyPriceLabel}
      />
      <VehiclePdpPageMeta modelName={vehicle.name} />
      <VehiclePdpHeroBanner
        productName={vehicle.name}
        vehicleImageSrc={resolvedHero.vehicleImageSrc}
        vehicleImageDesktopSrc={resolvedHero.vehicleImageDesktopSrc}
        skylineMobileSrc={resolvedHero.skylineMobileSrc}
        skylineDesktopSrc={resolvedHero.skylineDesktopSrc}
        vehicleImageAlt={`VinFast ${vehicle.name}`}
      />
      {resolvedHero.tagline ? (
        <VehiclePdpHeroTagline>{resolvedHero.tagline}</VehiclePdpHeroTagline>
      ) : null}
      {summary ? (
        <VehiclePdpProductSummary
          productTitle={vehicle.name}
          batteryLabel={vehiclePowerSourceLabel(slug)}
          includedEnergyLabel={vehicleIncludedEnergyLabel(slug)}
          priceMillions={vehicle.priceWithBattery}
          priceRentBattery={vehicle.priceRentBattery}
          catalogOnlyPriceLabel={vehicle.catalogOnlyPriceLabel}
          colorVariants={vehicle.colorVariants}
          defaultColorId={vehicle.defaultColorId}
          summary={summary}
        />
      ) : null}
      {stock && checkedAt && (
        <aside className="mx-auto max-w-7xl px-4 pb-8 sm:px-6" aria-label="Tồn màu tham khảo">
          <div className="rounded-md border border-[#eeeeee] bg-white p-4">
            <p className="font-medium">Nhóm màu ghi nhận còn hàng tại cửa hàng: {stock.availableColorGroups.join(", ")}.</p>
            <p className="mt-1 text-sm text-muted-foreground">Đối chiếu lúc {checkedAt} (giờ Việt Nam). Liên hệ đại lý xác nhận trước khi đến; dữ liệu không phải tồn kho trực tiếp.</p>
          </div>
        </aside>
      )}
      <VehiclePdpWarranty content={warrantyContentForVehicle(slug)} />
      {features ? <VehiclePdpFeatures preset={features} /> : null}
      {highlights ? <VehiclePdpHighlights preset={highlights} /> : null}
      {specs ? <VehiclePdpSpecs preset={specs} /> : null}
      {vehicle.specNote?.trim() && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-labelledby="vehicle-spec-note">
          <h2 id="vehicle-spec-note" className="text-xl font-semibold">Thông tin tham khảo và nguồn</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{vehicle.specNote}</p>
        </section>
      )}
      <VehiclePdpLeadFooter vehicleId={vehicle.id} vehicleName={vehicle.name} />
      <VehicleDealerGuides posts={await guides} />
    </>
  );
}
