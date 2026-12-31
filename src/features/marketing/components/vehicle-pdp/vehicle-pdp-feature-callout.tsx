import {
  PDP_ICON_HAS_CIRCLE_BADGE,
  resolvePdpIconSrc,
} from "@/features/vehicles/lib/vehicle-pdp-icons";

export type VehiclePdpFeatureCalloutProps = {
  iconKey: string;
  title: string;
  description: string;
};

/** Callout: hàng icon + title; mô tả 16px căn trái bên dưới. */
export function VehiclePdpFeatureCallout({
  iconKey,
  title,
  description,
}: VehiclePdpFeatureCalloutProps) {
  return (
    <article className="max-w-sm text-left">
      <div className="flex items-center gap-2.5">
        <CalloutIcon iconKey={iconKey} />
        <h3 className="text-[20px] font-semibold leading-tight text-[#0b0b0b] uppercase">
          {title}
        </h3>
      </div>
      <p className="mt-2 text-left text-[16px] leading-relaxed text-[#5c5c5c]">
        {description}
      </p>
    </article>
  );
}

function CalloutIcon({ iconKey }: { iconKey: string }) {
  const src = resolvePdpIconSrc(iconKey);
  if (!src) return null;

  if (PDP_ICON_HAS_CIRCLE_BADGE.has(iconKey)) {
    return (
      <img
        src={src}
        alt=""
        width={20}
        height={20}
        className="size-5 shrink-0"
        loading="lazy"
        decoding="async"
        aria-hidden
      />
    );
  }

  return (
    <div
      className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#1464f4]"
      aria-hidden
    >
      <img
        src={src}
        alt=""
        width={12}
        height={12}
        className="size-3 brightness-0 invert"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}