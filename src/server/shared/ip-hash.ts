import { createHash } from "crypto";
import { env } from "@/server/config/env";

export function hashIp(ip: string): string {
  return createHash("sha256")
    .update(`${ip}:${env.ipHashPepper}`)
    .digest("hex");
}