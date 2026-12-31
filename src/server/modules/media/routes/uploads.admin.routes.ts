import { Hono } from "hono";
import type { AuthVariables } from "@/server/api/middleware/session";
import { uploadsAdminController } from "../controllers/uploads.admin.controller";

export const adminUploadsRouter = new Hono<{ Variables: AuthVariables }>()
  .post("/vehicles", (c) => uploadsAdminController.upload(c, "vehicle"))
  .post("/blog", (c) => uploadsAdminController.upload(c, "blog"))
  .post("/landing", (c) => uploadsAdminController.upload(c, "landing"));