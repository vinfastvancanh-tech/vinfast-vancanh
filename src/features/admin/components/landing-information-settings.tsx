"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AdminLabeledField,
  adminInputClass,
} from "@/features/admin/components/admin-labeled-field";
import {
  EntityContainer,
  EntityHeader,
} from "@/features/admin/components/entity-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminApi } from "@/features/admin/lib/admin-api";
import {
  landingInformationFormSchema,
  type LandingInformationFormValues,
} from "@/features/shared/lib/form-schemas/landing-information";
import type { LandingSiteSettings, SocialLinks } from "@/features/marketing/lib/landing-site-settings";
import { rhfAdminSubmitOptions } from "@/features/admin/lib/rhf-admin";
import { useAdminMutationSync } from "@/features/admin/hooks/use-admin-mutation-sync";

const SOCIAL_FIELDS: { key: keyof SocialLinks; label: string }[] = [
  { key: "facebook", label: "Facebook" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
  { key: "discord", label: "Discord" },
  { key: "instagram", label: "Instagram" },
  { key: "zalo", label: "Zalo" },
];

function toFormValues(initial: LandingSiteSettings): LandingInformationFormValues {
  return {
    aboutEyebrow: initial.aboutEyebrow,
    aboutTitle: initial.aboutTitle,
    aboutBody: initial.aboutBody,
    addressLine: initial.addressLine,
    mapsUrl: initial.mapsUrl,
    mapsCtaLabel: initial.mapsCtaLabel,
    phone: initial.phone ?? "",
    email: initial.email ?? "",
    socialLinks: {
      facebook: initial.socialLinks.facebook ?? "",
      youtube: initial.socialLinks.youtube ?? "",
      tiktok: initial.socialLinks.tiktok ?? "",
      discord: initial.socialLinks.discord ?? "",
      instagram: initial.socialLinks.instagram ?? "",
      zalo: initial.socialLinks.zalo ?? "",
    },
  };
}

export function LandingInformationSettings({
  initial,
}: {
  initial: LandingSiteSettings;
}) {
  const form = useForm<LandingInformationFormValues>({
    resolver: zodResolver(landingInformationFormSchema),
    defaultValues: toFormValues(initial),
  });

  const { errors, isSubmitting } = form.formState;
  const syncAdmin = useAdminMutationSync();

  async function onSubmit(data: LandingInformationFormValues) {
    try {
      await adminApi.put("landing-settings", {
        json: {
          ...data,
          phone: data.phone.trim() || null,
          email: data.email.trim() || null,
          aboutImageSrc: null,
        },
      });
      toast.success("Đã lưu thông tin đại lý.");
      form.reset(data);
      await syncAdmin();
    } catch {
      toast.error("Không lưu được.");
    }
  }

  return (
    <EntityContainer
      variant="plain"
      header={<EntityHeader title="Cài đặt — Thông tin đại lý" />}
    >
      <p className="mb-4 text-sm text-[#536278]">
        Hiển thị trên khối giới thiệu (trang chủ), liên hệ, chân trang và mạng xã
        hội.
      </p>
      <form
        onSubmit={form.handleSubmit(onSubmit, rhfAdminSubmitOptions.onInvalid)}
        className="space-y-6"
      >
        <section className="rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5">
          <h2 className="mb-4 text-sm font-semibold">Giới thiệu (About)</h2>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminLabeledField label="Dòng nhỏ" error={errors.aboutEyebrow?.message}>
                <Input
                  className={adminInputClass()}
                  {...form.register("aboutEyebrow")}
                />
              </AdminLabeledField>
              <AdminLabeledField
                label="Tiêu đề"
                required
                error={errors.aboutTitle?.message}
              >
                <Input
                  className={adminInputClass(Boolean(errors.aboutTitle))}
                  {...form.register("aboutTitle")}
                />
              </AdminLabeledField>
            </div>
            <AdminLabeledField
              label="Nội dung (mỗi đoạn cách nhau một dòng trống)"
              required
              error={errors.aboutBody?.message}
            >
              <Textarea
                className="min-h-[10rem] w-full resize-y bg-white"
                {...form.register("aboutBody")}
              />
            </AdminLabeledField>
          </div>
        </section>

        <section className="rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5">
          <h2 className="mb-4 text-sm font-semibold">Liên hệ & bản đồ</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminLabeledField
              label="Địa chỉ"
              required
              error={errors.addressLine?.message}
              className="sm:col-span-2"
            >
              <Textarea
                className="min-h-[3.5rem] resize-y bg-white"
                {...form.register("addressLine")}
              />
            </AdminLabeledField>
            <AdminLabeledField
              label="Link Google Maps"
              required
              error={errors.mapsUrl?.message}
              className="sm:col-span-2"
            >
              <Input
                className={adminInputClass(Boolean(errors.mapsUrl))}
                placeholder="https://www.google.com/maps/search/?api=1&query=..."
                {...form.register("mapsUrl")}
              />
              <p className="mt-1 text-xs text-[#536278]">
                Dùng cho nút chỉ đường và nhúng bản đồ ở mục Ghé thăm showroom. Có
                thể dán link tìm kiếm, địa điểm hoặc URL embed (/maps/embed/…).
              </p>
            </AdminLabeledField>
            <AdminLabeledField label="Chữ nút bản đồ">
              <Input
                className={adminInputClass()}
                {...form.register("mapsCtaLabel")}
              />
            </AdminLabeledField>
            <AdminLabeledField label="Số điện thoại">
              <Input
                className={adminInputClass()}
                {...form.register("phone")}
              />
            </AdminLabeledField>
            <AdminLabeledField label="Email">
              <Input
                type="email"
                className={adminInputClass()}
                {...form.register("email")}
              />
            </AdminLabeledField>
          </div>
        </section>

        <section className="rounded-lg border border-[#e8edf3] bg-[#fcfcfd] p-4 md:p-5">
          <h2 className="mb-4 text-sm font-semibold">Mạng xã hội</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL_FIELDS.map(({ key, label }) => (
              <AdminLabeledField key={key} label={label}>
                <Input
                  className={adminInputClass()}
                  placeholder="youtube.com/… hoặc https://…"
                  {...form.register(`socialLinks.${key}`)}
                />
              </AdminLabeledField>
            ))}
          </div>
        </section>

        <div className="mt-6">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang lưu…" : "Lưu thông tin"}
          </Button>
        </div>
      </form>
    </EntityContainer>
  );
}