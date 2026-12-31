import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { auth, type SessionUser } from "@/server/auth";

export type AuthVariables = {
  user: SessionUser;
};

export const sessionMiddleware = createMiddleware<{
  Variables: AuthVariables;
}>(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session?.user) {
    throw new HTTPException(401, { message: "Unauthorized" });
  }
  const user = session.user as SessionUser;
  c.set("user", {
    id: user.id,
    email: user.email,
    name: user.name,
    role: (user as { role?: string }).role ?? "editor",
  });
  await next();
});

export function requireRoles(...roles: string[]) {
  return createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    const user = c.get("user");
    if (!roles.includes(user.role ?? "editor")) {
      throw new HTTPException(403, { message: "Forbidden" });
    }
    await next();
  });
}