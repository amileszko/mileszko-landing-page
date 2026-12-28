import { z } from "@mileszko-landing-page/contact/zod";

const publicEnvSchema = z.object({
  VITE_API_URL: z.url(),
  VITE_GOOGLE_TAG_MANAGER_ID: z.preprocess(
    value => value === "" ? undefined : value,
    z.string()
      .regex(/^GTM-[A-Z0-9]+$/)
      .optional(),
  ),
  VITE_HOST_NAME: z.url(),
});

const parsedEnv = publicEnvSchema.parse({
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_GOOGLE_TAG_MANAGER_ID: import.meta.env.VITE_GOOGLE_TAG_MANAGER_ID,
  VITE_HOST_NAME: import.meta.env.VITE_HOST_NAME,
});

const publicEnv = Object.freeze({
  apiUrl: parsedEnv.VITE_API_URL,
  googleTagManagerId: parsedEnv.VITE_GOOGLE_TAG_MANAGER_ID,
  hostName: parsedEnv.VITE_HOST_NAME,
});

export { publicEnv, publicEnvSchema };
