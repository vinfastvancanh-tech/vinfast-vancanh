import Link from "next/link";
import { FadeIn } from "@/features/shared/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { ContactForm } from "@/features/marketing/components/contact-form";
import type { VehiclePublic } from "@/features/marketing/lib/landing-api-types";
import type { LandingSiteSettings } from "@/features/marketing/lib/landing-site-settings";
import { verifiedShowroomMapTargets } from "@/features/marketing/lib/verified-showroom-map";
import { googleMapsEmbedSrc } from "@/features/marketing/lib/google-maps-embed";

export function ContactSection({
  vehicles,
  settings,
}: {
  vehicles: VehiclePublic[];
  settings: Pick<
    LandingSiteSettings,
    "aboutTitle" | "addressLine" | "mapsUrl" | "mapsCtaLabel" | "phone" | "socialLinks"
  >;
}) {
  const targets = verifiedShowroomMapTargets(settings.addressLine, settings.mapsUrl);
  const mapEmbedSrc = googleMapsEmbedSrc(targets?.embedSource ?? settings.mapsUrl);
  const mapLink = targets?.link ?? settings.mapsUrl;

  return (
    <section
      id="lienhe"
      className="relative mx-auto grid max-w-7xl scroll-mt-[calc(var(--site-header-offset,5.5rem)-var(--site-scroll-anchor-nudge))] gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-16"
    >
      <section aria-labelledby="contact-location-heading">
      <FadeIn>
        <h2 id="contact-location-heading" className="text-3xl font-bold">
          {settings.aboutTitle}
        </h2>
        <p className="mt-4">
          <strong>Địa chỉ:</strong> {settings.addressLine}
        </p>
        <p className="mt-2">Giờ mở cửa: 08:00–18:00 hằng ngày.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {settings.phone?.trim() && <Button variant="outline" asChild><a href={`tel:${settings.phone.replace(/\s/g, "")}`}>Gọi hotline</a></Button>}
          {settings.socialLinks?.zalo && <Button variant="outline" asChild><a href={settings.socialLinks.zalo} target="_blank" rel="noopener noreferrer">Nhắn Zalo</a></Button>}
        </div>
        {mapEmbedSrc ? (
          <div className="mt-6 overflow-hidden rounded-xl border border-[#e8edf3] bg-[#f2f5fa] shadow-sm">
            <iframe
              title="Bản đồ showroom"
              src={mapEmbedSrc}
              className="aspect-[4/3] w-full border-0 sm:aspect-[16/10]"
              loading="lazy"
              referrerPolicy="no-referrer"
              allowFullScreen
            />
          </div>
        ) : null}
        <Button asChild className={mapEmbedSrc ? "mt-4" : "mt-6"}>
          <Link
            href={mapLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {settings.mapsCtaLabel || "Xem đường đi"}
          </Link>
        </Button>
      </FadeIn>
      </section>
      <section id="tuvan" aria-labelledby="contact-form-heading"
        className="scroll-mt-[calc(var(--site-header-offset,5.5rem)+1rem)]">
      <FadeIn delay={0.1}>
        <h2 id="contact-form-heading" className="text-2xl font-bold">
          Yêu cầu tư vấn
        </h2>
        <div className="mt-6">
          <ContactForm vehicles={vehicles} />
        </div>
      </FadeIn>
      </section>
    </section>
  );
}