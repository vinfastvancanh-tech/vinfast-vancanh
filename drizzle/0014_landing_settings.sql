CREATE TABLE IF NOT EXISTS "landing_settings" (
  "id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
  "hero_slides" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "about_eyebrow" text DEFAULT 'GIỚI THIỆU ĐẠI LÝ' NOT NULL,
  "about_title" text DEFAULT 'Về VinFast Vân Canh' NOT NULL,
  "about_body" text DEFAULT '' NOT NULL,
  "about_image_src" text,
  "address_line" text DEFAULT '58–60 đường 422B, xã Sơn Đồng, Hà Nội' NOT NULL,
  "maps_url" text DEFAULT 'https://www.google.com/maps/search/?api=1&query=58-60+duong+422B+Son+Dong+Ha+Noi' NOT NULL,
  "maps_cta_label" text DEFAULT 'Xem đường đến showroom' NOT NULL,
  "phone" text,
  "email" text,
  "social_links" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

INSERT INTO "landing_settings" ("id", "hero_slides", "about_body")
VALUES (
  'default',
  '[{"imageSrc":"/assets/feliz.webp","eyebrow":"Đại lý xe máy điện VinFast 3S","title":"Khởi đầu\nhành trình xanh.","ctaLabel":"Khám phá dòng xe","ctaHref":"#xe"}]'::jsonb,
  E'Đại lý VinFast Vân Canh chuyên phân phối xe máy điện VinFast tại khu vực Sơn Đồng, Hoài Đức. Chúng tôi hỗ trợ tư vấn dòng xe, thử xe, đăng ký mua pin hoặc thuê pin và dịch vụ bảo dưỡng tận tâm.\n\nShowroom mở cửa hàng ngày với đội ngũ nhân viên am hiểu sản phẩm. Quý khách có thể đặt lịch ghé thăm hoặc gọi hotline để được hướng dẫn nhanh.\n\nCam kết trải nghiệm minh bạch về giá, chính sách pin và chăm sóc sau bán hàng theo tiêu chuẩn đại lý 3S VinFast.'
)
ON CONFLICT ("id") DO NOTHING;