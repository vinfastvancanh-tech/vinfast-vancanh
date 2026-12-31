"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { contactService } from "@/server/modules/contact/services/contact.service";

const schema = z.object({
  fullName: z.string().min(2).max(120),
  consent: z.literal(true),
  phone: z.string().regex(/^(\+84|0)(3|5|7|8|9)[0-9]{8}$/),
  email: z.string().email().max(255).optional(),
  interestedVehicleId: z.string().uuid().optional(),
  interestedModelName: z.string().optional(),
  message: z.string().max(2000).optional(),
  deviceId: z.string().min(8).max(64),
  contactHp: z.string().optional(),
  leadPosition: z.enum(["landing", "footer"]).optional(),
});

export async function submitContact(
  input: z.infer<typeof schema>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Thông tin không hợp lệ." };
  }

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "unknown";

  try {
    const result = await contactService.submit(parsed.data, {
      ip,
      userAgent: h.get("user-agent"),
    });

    if (!result.ok) {
      if (result.status === 400 && result.error === "Spam detected") {
        return { ok: false, error: "Không gửi được yêu cầu." };
      }
      if (result.status === 429) {
        return { ok: false, error: result.error };
      }
      return { ok: false, error: result.error };
    }

    return { ok: true };
  } catch (err) {
    console.error("[submitContact] failed", err);
    return {
      ok: false,
      error:
        "Hệ thống tạm không lưu được yêu cầu. Kiểm tra kết nối máy chủ hoặc gọi hotline đại lý.",
    };
  }
}