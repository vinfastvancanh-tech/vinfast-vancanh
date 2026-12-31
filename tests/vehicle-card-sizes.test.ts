import assert from "node:assert/strict";
import test from "node:test";
import { getImageProps } from "next/image";
import { vehicleCardSizes } from "../src/features/marketing/lib/vehicle-card-sizes";

const square = "/api/media/vehicles/hero/ac60df00-311d-4797-94bd-6f3387349300/vf-11.webp";
const wide = "/api/media/vehicles/hero/cbdcfb7e-4117-49ae-9c39-0c88e24a872c/vf-9.webp";

test("card sizes reflect the contained picture, including landscape originals", () => {
  assert.equal(vehicleCardSizes(square), "174px");
  assert.equal(vehicleCardSizes(wide), "280px");
  assert.equal(vehicleCardSizes("/api/media/vehicles/hero/7bad8fda-fcbb-4e6b-8d81-95893c197608/sadie-official-1920.jpg"), "310px");
  const { props } = getImageProps({
    src: square, alt: "Evo Grand II", width: 400, height: 190,
    sizes: vehicleCardSizes(square),
  });
  assert.equal(props.sizes, "174px");
  assert.match(props.srcSet ?? "", / 384w(?:,|$)/);
});

test("unmeasured uploads, even with a reused filename, retain responsive sizing", () => {
  for (const src of [
    "/api/media/vehicles/hero/new-upload/vf-11.webp",
    "https://example.com" + square,
    square + "?version=2",
  ]) {
    assert.equal(vehicleCardSizes(src), "(max-width: 639px) calc(100vw - 32px), (max-width: 1279px) 50vw, 400px");
  }
});
