import { z } from "@mileszko-landing-page/admin-contract/zod";

const trimTrailingSlashes = (url: string) => url.replace(/\/+$/u, "");

const publicEnvSchema = z.object({
  VITE_ADMIN_API_URL: z.url()
    .transform(trimTrailingSlashes),
  VITE_WEBSITE_ORIGIN: z.url()
    .transform(trimTrailingSlashes),
});

const parsedEnv = publicEnvSchema.parse({
  VITE_ADMIN_API_URL: import.meta.env.VITE_ADMIN_API_URL,
  VITE_WEBSITE_ORIGIN: import.meta.env.VITE_WEBSITE_ORIGIN,
});

const publicEnv = Object.freeze({
  apiBase: parsedEnv.VITE_ADMIN_API_URL,
  websiteOrigin: parsedEnv.VITE_WEBSITE_ORIGIN,
});

export { publicEnv, publicEnvSchema };
