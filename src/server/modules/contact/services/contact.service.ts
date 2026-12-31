import {
  createContactAdminNotification,
  markAdminNotificationReadByContactId,
} from "@/server/modules/notifications/repositories/admin-notification-inbox";
import { publishAdminNotification } from "@/server/modules/notifications/lib/admin-notifications";
import { logAdminAction } from "@/server/shared/audit";
import { hashIp } from "@/server/shared/ip-hash";
import { checkRateLimit } from "@/server/shared/rate-limit";
import type { z } from "zod";
import { contactPublicBodySchema, contactStatusPatchSchema } from "../dto/contact.dto";
import { contactRepository } from "../repositories/contact.repository";

export type ContactSubmissionBody = z.infer<typeof contactPublicBodySchema>;
export type ContactSubmissionContext = {
  ip: string;
  userAgent: string | null;
};

function normalizePhoneKey(phone: string): string {
  return phone.replace(/\D/g, "");
}

export const contactService = {
  async submit(
    body: ContactSubmissionBody,
    ctx: ContactSubmissionContext,
  ): Promise<
    | { ok: true; id: string }
    | { ok: false; error: string; status: 400 | 429 | 500 }
  > {
    // Protect every entry point, including runtime callers outside the validated route.
    if (body.consent !== true) {
      return { ok: false, error: "Vui lòng đồng ý để đại lý liên hệ tư vấn.", status: 400 };
    }
    if (body.contactHp?.trim()) {
      return { ok: false, error: "Spam detected", status: 400 };
    }

    const ipHash = hashIp(ctx.ip);
    const phoneKey = normalizePhoneKey(body.phone);

    const [ipLimit, deviceLimit, phoneLimit] = await Promise.all([
      checkRateLimit({ scope: "ip", key: ipHash, action: "contact" }),
      checkRateLimit({
        scope: "device",
        key: body.deviceId,
        action: "contact",
      }),
      checkRateLimit({
        scope: "phone",
        key: phoneKey,
        action: "contact",
      }),
    ]);

    if (!ipLimit.allowed || !deviceLimit.allowed || !phoneLimit.allowed) {
      return {
        ok: false,
        error: "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
        status: 429,
      };
    }

    const metadata: Record<string, unknown> = {};
    if (body.consent === true) {
      metadata.contactConsent = { purpose: "consultation", version: "2026-12-28", acceptedAt: new Date().toISOString() };
    }
    if (body.leadPosition) {
      metadata.leadPosition = body.leadPosition;
      metadata.leadType = "Escooter_Register_Consultation";
    }

    try {
      const created = await contactRepository.insert({
        fullName: body.fullName,
        phone: body.phone,
        email: body.email?.trim() || null,
        interestedVehicleId: body.interestedVehicleId ?? null,
        interestedModelName: body.interestedModelName ?? null,
        message: body.message ?? null,
        ipHash,
        deviceId: body.deviceId,
        userAgent: ctx.userAgent,
        metadata,
      });

      if (!created?.id) {
        return { ok: false, error: "Không lưu được yêu cầu.", status: 500 };
      }

      try {
        const notification = await createContactAdminNotification({
          id: created.id,
          fullName: created.fullName,
          phone: created.phone,
          interestedModelName: created.interestedModelName,
          createdAt: created.createdAt,
        });
        void publishAdminNotification(notification);
      } catch (notifyErr) {
        console.warn("[contact] notification inbox skipped", notifyErr);
      }

      return { ok: true, id: created.id };
    } catch (err) {
      console.error("[contact] insert failed", err);
      return { ok: false, error: "Không lưu được yêu cầu.", status: 500 };
    }
  },

  listAdmin(params: Parameters<typeof contactRepository.listAdmin>[0]) {
    return contactRepository.listAdmin(params);
  },

  getById(id: string) {
    return contactRepository.findById(id);
  },

  async updateStatus(
    id: string,
    body: z.infer<typeof contactStatusPatchSchema>,
    userId: string,
  ) {
    const row = await contactRepository.updateStatus(id, body.status);
    if (!row) return null;
    if (body.status === "read" || body.status === "archived") {
      await markAdminNotificationReadByContactId(userId, id);
    }
    await logAdminAction({
      userId,
      action: "update_status",
      entity: "contact",
      entityId: id,
      meta: { status: body.status },
    });
    return row;
  },

  async remove(id: string, userId: string) {
    const row = await contactRepository.delete(id);
    if (!row) return null;
    await markAdminNotificationReadByContactId(userId, id);
    await logAdminAction({
      userId,
      action: "delete",
      entity: "contact",
      entityId: id,
    });
    return row;
  },
};

/** @deprecated use contactService.submit */
export const submitContactRequest = contactService.submit.bind(contactService);