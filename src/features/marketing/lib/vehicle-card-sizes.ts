// Dimensions of the public originals checked on 2026-12-29. Match the full
// upload path, never the model name or filename (a replacement can be wider).
const cardDimensions = new Map<string, readonly [number, number]>([
  ["/api/media/vehicles/hero/7244994f-4113-4745-b8cf-1aa592b24ca7/vf-14.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/1f30e0cf-4bb5-4676-a77c-f3a1e987672c/vf-15.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/ea89ddf6-9967-4740-96d0-894e0ab9dedf/vf-16.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/cacbbac2-b6a8-41fb-8991-dd14bf5d1b74/vf-12.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/a7af033c-84c2-4007-a7a6-41a2d7e6655f/vf-13.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/ac60df00-311d-4797-94bd-6f3387349300/vf-11.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/cbdcfb7e-4117-49ae-9c39-0c88e24a872c/vf-9.webp", [2560, 1592]],
  ["/api/media/vehicles/hero/4f01bf07-7b15-47b4-b4a9-0c719f27b0fb/vf-22.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/8467b315-90e2-458e-a43e-74a890daf84a/vf-10.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/9f857d29-fa7f-4c03-9055-269c84837e37/vf-20.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/824f0821-410a-4eda-88c1-8585ed8593fc/vf-23.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/2cf1a9c6-3fd2-4085-aea4-dd8ffb419ad4/vf-7.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/46aa7196-a525-4cdb-a90f-ef34ad03d747/vf-2.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/7bd75ab2-ab21-4bc2-a3e5-38a66778e68d/VinFast-Kyo-do.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/2cb80d19-232d-4463-aa98-1000e1336567/vf-0.webp", [1840, 1035]],
  ["/api/media/vehicles/hero/3f6a874a-1ba5-4a59-b6fc-7c63515b44bb/vf-3.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/025e6455-fad0-4108-bac1-25c4cc2c8421/vf-8.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/2f6f5ef7-ab4e-44aa-abda-aaabea117f00/vf-6.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/fefdc25e-7f63-4c99-a900-df3805d5c724/vf-4.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/3b00cde4-31d0-4166-a8ef-e964a509356b/vf-18.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/8f893475-3338-46a6-984b-fe24e5f1b1ac/vf-17.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/011c8139-20c9-4c3f-96e9-4435641d32ab/vf-19.webp", [1074, 1074]],
  ["/api/media/vehicles/hero/7bad8fda-fcbb-4e6b-8d81-95893c197608/sadie-official-1920.jpg", [1920, 1080]],
]);

export function vehicleCardSizes(src: string): string {
  const dimensions = cardDimensions.get(src);
  if (!dimensions) {
    return "(max-width: 639px) calc(100vw - 32px), (max-width: 1279px) 50vw, 400px";
  }

  // In the 190px frame, object-contain and p-2 leave at most 174px of height.
  const [width, height] = dimensions;
  return Math.ceil((190 - 2 * 8) * width / height) + "px";
}
