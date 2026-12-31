import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/server/db/client";
import * as schema from "@/server/db/schema";
import { trustedAppOrigins } from "@/server/shared/app-url";
import { env } from "@/server/config/env";

const ngrokTunnel = /ngrok-free\.dev|\.ngrok\.io|\.ngrok\.app/i.test(
  env.auth.url,
);

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  secret: env.auth.secret,
  baseURL: env.auth.url,
  trustedOrigins: trustedAppOrigins(),
  advanced: ngrokTunnel ? { trustedProxyHeaders: true } : undefined,
  emailAndPassword: {
    enabled: true,
    disableSignUp: process.env.ALLOW_PUBLIC_SIGNUP === "true" ? false : true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "editor",
        input: false,
      },
    },
  },
});

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role?: string | null;
};