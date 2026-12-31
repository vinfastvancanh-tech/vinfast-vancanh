import { test } from "node:test";
import assert from "node:assert/strict";
import type { Metadata } from "next";
import { buildArticleSeoMetadata } from "../src/features/blog/lib/article-seo-metadata";
import { rootMetadataBase } from "../src/features/marketing/lib/seo-metadata";
import { seoCanonicalPath } from "../src/features/marketing/lib/seo-origin";

const affected = [
  ["vinfast-rasad-va-sadie-hai-phong-cach-xe-may-dien-cao-cap-dang-kham-pha", "VinFast Rasad và Sadie: hai phong cách cao cấp"],
  ["thu-xang-doi-dien-vinfast-van-canh-26-27-12-2026-tro-gia-den-1-trieu-dong", "Sự kiện thu xăng đổi điện 26–27/12/2026"],
  ["bao-duong-xe-may-dien-vinfast-tai-ha-noi-khi-nao-nen-den-dai-ly-3s", "Bảo dưỡng xe máy điện VinFast tại Hà Nội"],
  ["mua-xe-may-dien-vinfast-tai-van-canh-hoai-duc-ha-noi-den-dai-ly-3s-o-dau", "Mua xe máy điện VinFast tại Vân Canh, Hà Nội"],
  ["chon-xe-may-dien-vinfast-cho-hoc-sinh-5-tieu-chi-phu-huynh-nen-biet", "Chọn xe máy điện VinFast cho học sinh: 5 tiêu chí"],
  ["recap-le-khai-truong-vinfast-van-canh-ngay-06-12-2026-nhung-khoanh-khac-dang-nho", "Nhìn lại lễ khai trương ngày 06/12/2026"],
  ["di-30-50-km-moi-ngay-o-ha-noi-chon-xe-may-dien-vinfast-bao-nhieu-pin", "Đi 30–50 km/ngày ở Hà Nội: chọn bao nhiêu pin?"],
  ["so-sanh-vinfast-evo-grand-limited-va-evo-grand-premia-nen-chon-phien-ban-nao", "So sánh Evo Grand Limited và Evo Grand Premia"],
  ["mua-pin-hay-thue-pin-xe-may-dien-vinfast-so-sanh-tong-chi-phi-truoc-khi-chon", "Mua hay thuê pin VinFast? So sánh tổng chi phí"],
  ["huong-dan-thu-xang-doi-dien-tai-vinfast-van-canh-ngay-26-27-12-2026", "Hướng dẫn đổi xe xăng tại sự kiện 26–27/12/2026"],
  ["sac-xe-may-dien-vinfast-ton-bao-nhieu-tien-cach-tu-tinh-chi-phi-tai-nha", "Tính chi phí sạc xe máy điện VinFast tại nhà"],
  ["evo-lite-hay-evo-grand-lite-phu-huynh-o-van-canh-nen-chon-mau-nao", "Evo Lite hay Evo Grand Lite cho học sinh?"],
  ["so-sanh-vinfast-feliz-ii-va-vinfast-feliz-2027-nen-chon-phien-ban-nao", "So sánh VinFast Feliz II và Feliz 2027"],
  ["bao-hanh-xe-may-dien-vinfast-6-nam-pin-8-nam-can-biet-gi", "Điều kiện bảo hành VinFast: xe 6 năm, pin 8 năm"],
  ["vinfast-van-canh-chinh-thuc-khai-truong-dai-ly-3s-xe-may-dien-tai-ha-noi", "Khai trương đại lý xe máy điện 3S tại Hà Nội"],
  ["mua-xe-may-dien-lan-dau-7-dieu-can-hoi-truoc-khi-dat-coc-o-ha-noi", "Mua xe điện lần đầu: 7 câu hỏi trước khi đặt cọc"],
  ["nen-mua-xe-may-dien-vinfast-nao-de-di-lam-hang-ngay-tai-ha-noi", "Chọn xe máy điện VinFast đi làm ở Hà Nội"],
  ["gia-lan-banh-xe-may-dien-vinfast-o-ha-noi-gom-nhung-khoan-nao", "Chi phí lăn bánh xe máy điện VinFast tại Hà Nội"],
  ["xe-may-dien-vinfast-di-mua-duoc-khong-cach-xu-ly-khi-xe-bi-ngap-nuoc", "Xe điện VinFast đi mưa và xử lý khi ngập nước"],
  ["xe-may-dien-vinfast-len-dien-nhung-van-ga-khong-chay-kiem-tra-gi-truoc", "Xe điện VinFast lên điện nhưng vặn ga không chạy"],
  ["lop-xe-may-dien-vinfast-bao-nhieu-hoi-la-du-vi-sao-lop-non-khien-xe-nhanh-het-pin", "Lốp non khiến xe điện hao pin: áp suất đúng"],
  ["tim-tram-sac-va-tu-doi-pin-xe-may-dien-vinfast-gan-van-canh-the-nao", "Tìm trạm sạc và tủ đổi pin VinFast gần Vân Canh"],
  ["sac-xe-may-dien-vinfast-tai-nha-chung-cu-va-nha-tro-the-nao-cho-an-toan", "Sạc xe điện an toàn tại nhà, chung cư, nhà trọ"],
] as const;

function resolvedTitle(metadata: Metadata): string {
  const rootTitle = rootMetadataBase().title;
  const articleTitle = metadata.title;
  if (typeof articleTitle === "string") {
    assert.ok(rootTitle && typeof rootTitle !== "string" && "template" in rootTitle && rootTitle.template);
    return rootTitle.template.replace("%s", articleTitle);
  }
  assert.ok(articleTitle && typeof articleTitle !== "string" && "absolute" in articleTitle && typeof articleTitle.absolute === "string");
  return articleTitle.absolute;
}

const originalTitle = "Tiêu đề bài viết đã đăng rất dài, có nội dung đầy đủ và những chi tiết cần xem trước khi quyết định";
const post = {
  slug: "bai-viet",
  title: originalTitle,
  excerpt: "Mô tả gốc.",
  coverImage: "/assets/logo-vinvc.png",
};

test("23 affected URLs have distinct editorial titles below 70 characters including actual root suffix", () => {
  const all = affected.map(([slug, expected]) => {
    const source = { ...post, slug };
    const snapshot = { ...source };
    const metadata = buildArticleSeoMetadata(source);
    assert.equal(metadata.title, expected);
    const title = resolvedTitle(metadata);
    assert.ok(title.length < 70, title);
    assert.match(title, / \| VinFast Vân Canh$/);
    assert.equal(metadata.alternates?.canonical, seoCanonicalPath(`/tin-tuc/${slug}`));
    assert.equal(metadata.description, source.excerpt);
    assert.equal(metadata.openGraph?.title, expected);
    assert.equal(metadata.twitter?.title, expected);
    assert.deepEqual(source, snapshot);
    return title;
  });
  assert.equal(all.length, 23);
  assert.equal(new Set(all).size, 23);
});

test("both expired trade-in event titles include their original event dates and do not imply a live offer", () => {
  for (const [slug] of affected.filter(([slug]) => slug.includes("thu-xang-doi-dien"))) {
    const title = resolvedTitle(buildArticleSeoMetadata({ ...post, slug }));
    assert.match(title, /26–27\/12\/2026/);
    assert.doesNotMatch(title, /trợ giá|đến 1 triệu|ưu đãi|hôm nay/i);
  }
});

test("a short actual editorial title wins even for previously affected slugs", () => {
  const source = { ...post, slug: affected[0][0], title: "So sánh Rasad và Sadie" };
  const metadata = buildArticleSeoMetadata(source);
  assert.equal(metadata.title, source.title);
  assert.equal(resolvedTitle(metadata), `${source.title} | VinFast Vân Canh`);
});

test("future long titles omit optional branding rather than cutting an unverified headline or its caveats", () => {
  const title = "Chính sách bảo hành và các điều kiện áp dụng cho xe điện";
  const metadata = buildArticleSeoMetadata({ ...post, title });
  assert.ok(title.length < 70);
  assert.deepEqual(metadata.title, { absolute: title });
  assert.equal(resolvedTitle(metadata), title);
  const longer = "Chính sách hỗ trợ xe điện chỉ dành cho khách hàng đủ điều kiện, không phải mọi trường hợp đều được miễn phí";
  const result = buildArticleSeoMetadata({ ...post, title: longer, excerpt: "" });
  assert.equal(resolvedTitle(result), longer);
  assert.equal(result.description, longer);
  assert.equal(result.openGraph?.title, longer);
});

test("only the HTML/article metadata is adjusted; canonical, excerpt, image, and index policy use the shared builder", () => {
  const slug = affected[0][0];
  const data = buildArticleSeoMetadata({ ...post, slug });
  assert.equal(data.alternates?.canonical, seoCanonicalPath(`/tin-tuc/${slug}`));
  assert.equal(data.description, post.excerpt);
  assert.deepEqual(data.robots, rootMetadataBase().robots);
  assert.equal(data.openGraph?.url, seoCanonicalPath(`/tin-tuc/${slug}`));
  assert.ok(Array.isArray(data.openGraph?.images));
});
