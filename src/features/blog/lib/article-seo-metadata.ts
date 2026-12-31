import { ARTICLE_SHARE_FALLBACK } from "@/features/blog/lib/blog-cover";
import type { Metadata } from "next";
import type { BlogPostPublic } from "@/features/marketing/lib/landing-api-types";
import { buildSeoMetadata } from "@/features/marketing/lib/seo-metadata";
import { SITE_DEALER_NAME } from "@/features/marketing/lib/seo-site";

/** Bing's warning threshold; use at most 69 characters, including the root title suffix. */
const MAX_ARTICLE_SEO_TITLE_LENGTH = 69;
const ROOT_TITLE_SUFFIX = ` | ${SITE_DEALER_NAME}`;

/** Editorial titles for the exact 23 long-article URLs from the 28/12/2026 Bing scan.
 * Keep these separate from the post title, slug, page heading, and article content.
 * Event titles are historical and do not imply a currently available discount.
 */
const ARTICLE_SEO_TITLES: ReadonlyMap<string, string> = new Map([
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
]);

function titleFitsWithDealer(title: string): boolean {
  return (title + ROOT_TITLE_SUFFIX).length <= MAX_ARTICLE_SEO_TITLE_LENGTH;
}

export function buildArticleSeoMetadata(
  post: Pick<BlogPostPublic, "slug" | "title" | "excerpt" | "coverImage" | "coverImageAlt">,
): Metadata {
  const originalTitle = post.title.trim().replace(/\s+/g, " ") || "Bài viết";
  // Honour a later editorial change to an already-short title.
  const curatedTitle = titleFitsWithDealer(originalTitle)
    ? undefined
    : ARTICLE_SEO_TITLES.get(post.slug);
  const title = curatedTitle ?? originalTitle;
  const cover = post.coverImage?.trim();
  const metadata = buildSeoMetadata({
    title,
    description: post.excerpt?.trim() || post.title,
    pathname: `/tin-tuc/${post.slug}`,
    ogImage: cover || ARTICLE_SHARE_FALLBACK,
    ogImageAlt: cover ? post.coverImageAlt?.trim() || post.title : `Logo ${SITE_DEALER_NAME}`,
    ogImageSize: cover ? undefined : { width: 1200, height: 630 },
    ogType: "article",
  });

  // The root layout normally appends " | VinFast Vân Canh". For future,
  // unreviewed long titles, drop this optional suffix rather than guessing
  // which words/conditions in the original headline can safely be removed.
  // A headline that is still long should be reviewed by an editor.
  return titleFitsWithDealer(title)
    ? metadata
    : { ...metadata, title: { absolute: title } };
}
