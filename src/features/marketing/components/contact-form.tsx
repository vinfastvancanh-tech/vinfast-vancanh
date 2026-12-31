"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getContactDeviceId } from "@/features/contact/lib/contact-device-id";
import { submitContact } from "@/features/contact/lib/actions/contact";
import {
  contactFormSchema,
  type ContactFormValues,
} from "@/features/shared/lib/form-schemas/contact";
import { useLandingVehiclesQuery } from "@/features/marketing/hooks/use-landing-queries";
import type { VehiclePublic } from "@/features/marketing/lib/landing-api-types";
import { recordMarketingEvent } from "@/features/marketing/lib/marketing-events";
import { contactFormSubmitOptions } from "@/features/contact/lib/contact-form-submit";
import {
  pdpFadeUpItem,
  pdpItem,
  pdpReveal,
  pdpStaggerContainer,
} from "@/features/vehicles/lib/vehicle-pdp-motion";
import { PDP_SECTION_BODY_MT_CLASS } from "@/features/marketing/components/vehicle-pdp/vehicle-pdp-section-title";

type LockedVehicle = { id: string; name: string };

export type ContactFormProps = {
  vehicles?: VehiclePublic[];
  lockedVehicle?: LockedVehicle;
  variant?: "default" | "pdp-footer";
  pdpRevealStagger?: boolean;
  pdpLeadTitle?: ReactNode;
  pdpLeadSubtitle?: ReactNode;
};

export function ContactForm({
  vehicles = [],
  lockedVehicle,
  variant = "default",
  pdpRevealStagger = false,
  pdpLeadTitle,
  pdpLeadSubtitle,
}: ContactFormProps) {
  const isPdpFooter = variant === "pdp-footer";
  const reduceMotion = useReducedMotion();
  // Choose the DOM structure from props only: the server cannot read motion preferences.
  const usePdpStagger = isPdpFooter && pdpRevealStagger;

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      vehicleId: "none",
      consent: false,
      message: "",
    },
  });

  const { isSubmitting, isReady } = form.formState;
  const vehicleId = useWatch({ control: form.control, name: "vehicleId" });

  const honeypotRef = useRef<HTMLInputElement>(null);
  const vehiclesQuery = useLandingVehiclesQuery();
  const vehicleList = useMemo(() => {
    const fromQuery = vehiclesQuery.data?.items;
    if (fromQuery && fromQuery.length > 0) return fromQuery;
    return vehicles;
  }, [vehicles, vehiclesQuery.data?.items]);

  useEffect(() => {
    if (lockedVehicle) return;
    function selectVehicle(event: Event) {
      const id = (event as CustomEvent<unknown>).detail;
      if (typeof id === "string" && vehicleList.some((v) => v.id === id)) {
        form.setValue("vehicleId", id, { shouldDirty: true });
      }
    }
    window.addEventListener("vf:consult-vehicle", selectVehicle);
    return () => window.removeEventListener("vf:consult-vehicle", selectVehicle);
  }, [form, lockedVehicle, vehicleList]);

  const selectedVehicle = useMemo(() => {
    if (lockedVehicle) return lockedVehicle;
    if (vehicleId === "none") return undefined;
    return vehicleList.find((v) => v.id === vehicleId);
  }, [lockedVehicle, vehicleId, vehicleList]);

  async function onSubmit(values: ContactFormValues) {
    let deviceId = "";
    try {
      deviceId = getContactDeviceId();
    } catch {
      toast.error("Trình duyệt chặn lưu trữ cục bộ. Vui lòng tắt chế độ riêng tư hoặc thử trình duyệt khác.");
      return;
    }
    if (!deviceId) {
      toast.error("Không khởi tạo được phiên gửi form. Vui lòng tải lại trang.");
      return;
    }

    const phone = values.phone.replace(/\s+/g, "");
    const emailRaw = values.email?.trim() ?? "";
    let res: Awaited<ReturnType<typeof submitContact>>;
    try {
      res = await submitContact({
        fullName: values.fullName.trim(),
        consent: true,
        phone,
        email: emailRaw || undefined,
        interestedVehicleId: selectedVehicle?.id,
        interestedModelName: selectedVehicle?.name,
        message: values.message?.trim() || undefined,
        deviceId,
        contactHp: honeypotRef.current?.value ?? "",
        leadPosition: isPdpFooter ? "footer" : "landing",
      });
    } catch {
      toast.error(
        "Không gửi được yêu cầu. Thử lại hoặc gọi hotline đại lý.",
      );
      return;
    }
    if (res.ok) {
      recordMarketingEvent("generate_lead", isPdpFooter ? "vehicle_detail" : "landing");
      toast.success(
        isPdpFooter
          ? "Đã đăng ký tư vấn. VinFast Vân Canh sẽ liên hệ sớm."
          : "Đã gửi yêu cầu. Đội ngũ đại lý sẽ liên hệ sớm.",
        { position: "bottom-center" },
      );
      form.reset({
        fullName: "",
        phone: "",
        email: "",
        vehicleId: "none",
        consent: false,
        message: "",
      });
    } else {
      toast.error(res.error);
    }
  }

  const motionFormProps = usePdpStagger ? pdpReveal(reduceMotion, pdpStaggerContainer) : {};
  const itemProps = pdpItem(pdpFadeUpItem, reduceMotion);
  const FormTag = usePdpStagger ? motion.form : "form";

  const formFields = (
    <>
      <FormField
        control={form.control}
        name="fullName"
        render={({ field }) => (
          <FormItem
            data-field-error={form.formState.errors.fullName ? "true" : undefined}
          >
            <FormLabel>
              Họ và tên <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                autoComplete="name"
                maxLength={80}
                placeholder={isPdpFooter ? "Nhập họ tên" : "Họ tên của bạn"}
                {...field}
              />
            </FormControl>
            <FormDescription className="sr-only">Nhập họ và tên để đại lý liên hệ.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="phone"
        render={({ field }) => (
          <FormItem
            data-field-error={form.formState.errors.phone ? "true" : undefined}
          >
            <FormLabel>
              Số điện thoại <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                type="tel"
                autoComplete="tel"
                maxLength={12}
                placeholder={isPdpFooter ? "Nhập số điện thoại" : "09xxxxxxxx"}
                {...field}
              />
            </FormControl>
            <FormDescription className="sr-only">Nhập số điện thoại di động Việt Nam.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem
            data-field-error={form.formState.errors.email ? "true" : undefined}
          >
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input
                type="email"
                autoComplete="email"
                maxLength={255}
                placeholder={isPdpFooter ? "Địa chỉ email" : "email@example.com"}
                {...field}
              />
            </FormControl>
            <FormDescription className="sr-only">Không bắt buộc nhập email.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      {!lockedVehicle ? (
        <FormField
          control={form.control}
          name="vehicleId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mẫu xe quan tâm</FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
              >
                <FormControl>
                  <SelectTrigger aria-label="Mẫu xe quan tâm">
                    <SelectValue placeholder="Chưa chọn mẫu xe" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="none">Chưa chọn mẫu xe</SelectItem>
                  {vehicleList.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription className="sr-only">Chọn mẫu xe hoặc để trống nếu chưa quyết định.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : null}

      {!isPdpFooter ? (
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ghi chú (tuỳ chọn)</FormLabel>
              <FormControl>
                <Textarea rows={3} {...field} />
              </FormControl>
              <FormDescription className="sr-only">Nội dung cần tư vấn, không bắt buộc.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : null}

      <FormField
        control={form.control}
        name="consent"
        render={({ field }) => (
          <FormItem>
            <div className="flex items-start gap-2">
              <FormControl>
                <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary"
                  checked={field.value} onChange={(event) => field.onChange(event.target.checked)}
                  onBlur={field.onBlur} name={field.name} ref={field.ref} />
              </FormControl>
              <FormLabel className="text-sm leading-relaxed font-normal">
                Tôi đồng ý để VinFast Vân Canh sử dụng thông tin đã nhập nhằm liên hệ tư vấn xe.
              </FormLabel>
            </div>
            <FormDescription className="sr-only">Bắt buộc đồng ý trước khi gửi yêu cầu.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <Button
        type="submit"
        className={isPdpFooter ? "h-11 w-full" : undefined}
        disabled={!isReady || isSubmitting}
      >
        {isSubmitting
          ? "Đang gửi..."
          : isPdpFooter
            ? "Đăng ký"
            : "Gửi yêu cầu tư vấn"}
      </Button>

      <p className="text-sm text-muted-foreground">
        Bạn có thể yêu cầu ngừng liên hệ qua hotline của đại lý. Không nhập thông tin nhạy cảm vào ghi chú.
      </p>
    </>
  );

  return (
    <Form {...form}>
      <FormTag
        method="post"
        id={isPdpFooter ? "lead-pdp-footer-form" : undefined}
        className="grid gap-4"
        onSubmit={(event) => form.handleSubmit(onSubmit, contactFormSubmitOptions.onInvalid)(event)}
        data-lead-type="Escooter_Register_Consultation"
        data-lead-position={isPdpFooter ? "footer" : "landing"}
        data-model-name={lockedVehicle?.name}
        {...motionFormProps}
      >
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden opacity-0" aria-hidden>
          <label htmlFor="vf-contact-hp">Để trống</label>
          <input
            ref={honeypotRef}
            id="vf-contact-hp"
            name="vf_contact_hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        {pdpLeadTitle ? (
          usePdpStagger ? (
            <motion.div {...itemProps}>{pdpLeadTitle}</motion.div>
          ) : (
            pdpLeadTitle
          )
        ) : null}
        {pdpLeadSubtitle ? (
          usePdpStagger ? (
            <motion.div {...itemProps}>{pdpLeadSubtitle}</motion.div>
          ) : (
            pdpLeadSubtitle
          )
        ) : null}

        {usePdpStagger ? (
          <motion.div
            {...itemProps}
            className={PDP_SECTION_BODY_MT_CLASS}
          >
            <div className="grid gap-4">{formFields}</div>
          </motion.div>
        ) : (
          <div className={isPdpFooter ? "grid gap-4" : "contents"}>
            {formFields}
          </div>
        )}
      </FormTag>
    </Form>
  );
}