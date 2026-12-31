import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { checkDbConnection } from "@/server/db/client";
import { adminRouter } from "./admin.router";
import { mediaRouter } from "@/server/modules/media/routes/media.routes";
import { publicRouter } from "./public.router";

const app = new Hono().basePath("/api");

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: (origin) => origin ?? "",
    credentials: true,
  }),
);

app.get("/health", async (c) => {
  const dbOk = await checkDbConnection();
  return c.json({ ok: true, database: dbOk ? "connected" : "disconnected" });
});

app.route("/media", mediaRouter);
app.route("/public", publicRouter);
app.route("/admin", adminRouter);

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ error: err.message }, err.status);
  }
  console.error(err);
  return c.json({ error: "Internal server error" }, 500);
});

export default app;