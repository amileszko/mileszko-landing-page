import {
  OpenApiGeneratorV3,
  OpenAPIRegistry,
} from "@asteasolutions/zod-to-openapi";
import {
  CONTACT_MESSAGES_PATH,
  ContactMessageRequestSchema,
  ContactMessageResponseSchema,
  InternalErrorSchema,
  InvalidInputErrorSchema,
} from "@mileszko-landing-page/contact";
import fs from "node:fs";

const registry = new OpenAPIRegistry();

const stringHeader = { schema: { type: "string" as const } };

const commonResponseHeaders = {
  "Access-Control-Allow-Headers": stringHeader,
  "Access-Control-Allow-Methods": stringHeader,
  "Access-Control-Allow-Origin": stringHeader,
  "Cache-Control": stringHeader,
  "Permissions-Policy": stringHeader,
  "Referrer-Policy": stringHeader,
  "Strict-Transport-Security": stringHeader,
  "Vary": stringHeader,
  "X-Content-Type-Options": stringHeader,
  "X-Frame-Options": stringHeader,
};

registry.registerPath(
  {
    method: "post",
    path: CONTACT_MESSAGES_PATH,
    request: {
      body:
        {
          content:
            {
              "multipart/form-data":
                { schema: ContactMessageRequestSchema },
            },
        },
    },
    responses: {
      200: {
        content:
          {
            "application/json":
              { schema: ContactMessageResponseSchema },
          },
        description: "Message delivered.",
        headers: commonResponseHeaders,
      },
      400: {
        content: { "application/json": { schema: InvalidInputErrorSchema } },
        description: "Bad request.",
        headers: commonResponseHeaders,
      },
      500: {
        content: { "application/json": { schema: InternalErrorSchema } },
        description: "Internal server error.",
        headers: commonResponseHeaders,
      },
    },
  },
);

registry.registerPath(
  {
    method: "options",
    path: CONTACT_MESSAGES_PATH,
    responses: {
      204: {
        description: "CORS preflight response.",
        headers: commonResponseHeaders,
      },
    },
  },
);

const generator = new OpenApiGeneratorV3(registry.definitions);

const document = JSON.stringify(
  generator.generateDocument({
    info: {
      title: "Amadeusz Mileszko Landing Page Contact API",
      version: "1.0.0",
    },
    openapi: "3.0.0",
  }),
  undefined,
  2,
);

if (!fs.existsSync("dist")) {
  fs.mkdirSync(
    "dist",
    { recursive: true },
  );
}

fs.writeFileSync(
  "dist/api.json",
  document,
);
