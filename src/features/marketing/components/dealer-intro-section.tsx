import Link from "next/link";
import { FadeIn } from "@/features/shared/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import {
  splitAboutParagraphs,
  type LandingSiteSettings,
} from "@/features/marketing/lib/landing-site-settings";

export function DealerIntroSection({
  settings,
}: {
  settings: Pick<
    LandingSiteSettings,
    | "aboutEyebrow"
    | "aboutTitle"
    | "aboutBody"
    | "mapsUrl"
    | "mapsCtaLabel"
  >;
}) {
  const paragraphs = splitAboutParagraphs(settings.aboutBody);

  return (
    <section
      className="border-t border-[#e8edf3] bg-white"
      aria-labelledby="dealer-intro-title"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <FadeIn>
          <h2
            id="dealer-intro-title"
            className="text-2xl font-bold text-[#101e37] sm:text-3xl"
          >
            {settings.aboutTitle}
          </h2>
          <div className="mt-4 w-full space-y-4 text-[#536278] leading-relaxed">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Button asChild className="mt-6">
            <Link
              href={settings.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {settings.mapsCtaLabel}
            </Link>
          </Button>
        </FadeIn>
      </div>
    </section>
  );
}