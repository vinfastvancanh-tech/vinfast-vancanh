import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/server/auth";

export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = (session.user as { role?: string }).role ?? "editor";
  if (role !== "admin" && role !== "editor") {
    redirect("/login?reason=forbidden");
  }
  return { session, user: session.user, role };
}

export async function requireAdmin() {
  const { session, user, role } = await requireAuth();
  if (role !== "admin") redirect("/admin?reason=forbidden");
  return { session, user };
}