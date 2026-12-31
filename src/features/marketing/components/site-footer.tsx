import { verifiedDealerProfiles } from "@/features/marketing/lib/verified-dealer-profiles";
import { gaNoticeHref } from "@/features/marketing/lib/marketing-analytics";
import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { SiteBrand } from "@/features/marketing/components/site-brand";
import {
  FooterSocialIcons,
  hasFooterSocialLinks,
} from "@/features/marketing/components/footer-social-icons";
import type { LandingSiteSettings } from "@/features/marketing/lib/landing-site-settings";
import { DEFAULT_LANDING_SITE_SETTINGS } from "@/features/marketing/lib/landing-site-settings";
export function SiteFooter({
  settings = DEFAULT_LANDING_SITE_SETTINGS,
}: {
  settings?: Pick<
    LandingSiteSettings,
    "aboutTitle" | "addressLine" | "phone" | "email" | "socialLinks"
  >;
}) {
  const socialLinks = { ...settings.socialLinks, ...verifiedDealerProfiles(settings) };
  const showSocial = hasFooterSocialLinks(socialLinks);

  return (
    <footer className="bg-[#eceff3] px-4 py-10 text-foreground sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="min-w-0">
            <SiteBrand />
            {settings.aboutTitle?.trim() ? (
              <p className="mt-4 text-base font-semibold text-foreground">
                {settings.aboutTitle}
              </p>
            ) : null}
            {settings.addressLine?.trim() ? (
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {settings.addressLine}
              </p>
            ) : null}
          </div>

          <aside className="flex w-full flex-col items-start text-left lg:w-auto lg:max-w-sm lg:shrink-0">
            <h2 className="text-base font-semibold text-foreground">
              Dịch vụ khách hàng
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              {settings.phone?.trim() ? (
                <a
                  href={`tel:${settings.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2.5 text-sm font-medium text-primary transition hover:text-primary/80 hover:underline"
                >
                  <Phone
                    className="size-[1.125rem] shrink-0 text-muted-foreground"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  {settings.phone}
                </a>
              ) : null}
              {settings.email?.trim() ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2.5 text-sm font-medium text-primary transition hover:text-primary/80 hover:underline"
                >
                  <Mail
                    className="size-[1.125rem] shrink-0 text-muted-foreground"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  {settings.email}
                </a>
              ) : null}
            </div>

            {showSocial ? (
              <div className="mt-6">
                <h2 className="text-base font-semibold text-foreground">
                  Kết nối cửa hàng
                </h2>
                <FooterSocialIcons links={socialLinks} className="mt-3" />
              </div>
            ) : null}
          </aside>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <p className="min-w-0 text-sm text-muted-foreground">
            Thông tin sản phẩm tham khảo từ{" "}
            <Link
              href="https://vinfastauto.com/vn_vi/cho-xe-may-dien"
              className="text-primary underline underline-offset-2 hover:text-primary/80"
              target="_blank"
              rel="noopener noreferrer"
            >
              VinFast Việt Nam
            </Link>
            . Website đại lý, không phải trang chủ hãng.
          </p>
          {gaNoticeHref && (
            <a href={gaNoticeHref} className="text-sm underline" target="_blank" rel="noopener noreferrer">
              Thông báo quyền riêng tư về đo lường
            </a>
          )}
          <p className="shrink-0 text-sm text-muted-foreground sm:text-right">
            © {new Date().getFullYear()} VinFast Vân Canh
          </p>
        </div>
      </div>
    </footer>
  );
}