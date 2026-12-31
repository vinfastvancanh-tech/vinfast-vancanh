import type { Context } from "hono";
import type { MediaUploadScope } from "@/features/vehicles/lib/media-upload-kind";
import type { AuthVariables } from "@/server/api/middleware/session";
import { uploadsAdminService } from "../services/uploads.admin.service";

type AdminCtx = Context<{ Variables: AuthVariables }>;

export const uploadsAdminController = {
  async upload(c: AdminCtx, routeScope: MediaUploadScope) {
    const form = await c.req.formData();
    const result = await uploadsAdminService.upload(routeScope, form);
    if (!result.ok) {
      return c.json({ error: result.error }, result.status as 400);
    }
    return c.json({
      scope: result.scope,
      mediaType: result.mediaType,
      mediaId: result.mediaId,
      storageKey: result.storageKey,
      url: result.url,
    });
  },
};