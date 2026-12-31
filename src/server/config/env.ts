export const env = {
  landingApiKey: process.env.LANDING_API_KEY ?? "",
  ipHashPepper: process.env.IP_HASH_PEPPER ?? "dev-pepper-change-me",
  contactRateLimit: Number(process.env.CONTACT_RATE_LIMIT ?? "5"),
  contactRateWindowMinutes: Number(process.env.CONTACT_RATE_WINDOW_MINUTES ?? "15"),
  auth: {
    secret: process.env.BETTER_AUTH_SECRET ?? "",
    url: process.env.BETTER_AUTH_URL ?? process.env.APP_URL ?? "http://localhost:3000",
  },
};