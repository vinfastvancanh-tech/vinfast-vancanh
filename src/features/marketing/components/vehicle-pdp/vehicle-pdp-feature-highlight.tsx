import {
  PDP_ICON_HAS_CIRCLE_BADGE,
  resolvePdpIconSrc,
} from "@/features/vehicles/lib/vehicle-pdp-icons";

export type VehiclePdpFeatureHighlightProps = {
  iconKey: string;
  title: string;
  description: string;
};

/** Hai block nổi bật trên nền xám (LFP, bảo quản pin). */
export function VehiclePdpFeatureHighlight({
  iconKey,
  title,
  description,
}: VehiclePdpFeatureHighlightProps) {
  return (
    <article className="flex flex-col items-center px-4 py-6 text-center sm:px-6 sm:py-8">
      <HighlightIcon iconKey={iconKey} />
      <h3 className="mt-6 text-xl font-medium text-[#0b0b0b] sm:text-2xl">
        {title}
      </h3>
      <p className="mt-3 max-w-md text-center text-[16px] leading-relaxed text-[#5c5c5c]">
        {description}
      </p>
    </article>
  );
}

function HighlightIcon({ iconKey }: { iconKey: string }) {
  const src = resolvePdpIconSrc(iconKey);
  if (!src) return null;

  if (PDP_ICON_HAS_CIRCLE_BADGE.has(iconKey)) {
    return (
      <img
        src={src}
        alt=""
        width={96}
        height={96}
        className="size-20 shrink-0 sm:size-24"
        loading="lazy"
        decoding="async"
        aria-hidden
      />
    );
  }

  return (
    <div
      className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[#1464f4] sm:size-24"
      aria-hidden
    >
      <img
        src={src}
        alt=""
        width={40}
        height={40}
        className="size-9 brightness-0 invert sm:size-10"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}