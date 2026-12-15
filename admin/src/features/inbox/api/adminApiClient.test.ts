import { z } from "@mileszko-landing-page/admin-contract/zod";
import { describe, expect, it } from "vitest";

import { initI18next } from "../../../i18n/config";
import { AdminApiError, createAdminApiClient } from "./adminApiClient";
import { resolveAdminErrorMessage } from "./resolveAdminErrorMessage";

const apiBase = "https://api.admin.example.com";
const accessToken = "id-token";
const payloadSchema = z.object({ value: z.string() });

const translate = (key: string) => `translated:${key}`;

const fetchUnauthorized: typeof fetch = () => Promise.resolve(new Response(
  "",
  { status: 401 },
));

const fetchUnknownError: typeof fetch = () => Promise.resolve(Response.json(
  { code: "NOT_A_CODE" },
  { status: 400 },
));

const createClient = (
  fetchFn: typeof fetch,
  onUnauthorized: () => Promise<void> = () => Promise.resolve(),
) => createAdminApiClient({
  accessToken,
  apiBase,
  fetchFn,
  onUnauthorized,
  resolveErrorMessage: response => resolveAdminErrorMessage(
    response,
    translate,
  ),
  translate,
});

describe(
  "createAdminApiClient",
  () => {
    it(
      "sends the bearer token and returns the parsed payload",
      async () => {
        let requestUrl = "";
        let requestMethod = "";
        let requestHeaders: HeadersInit | undefined;
        let requestBody: BodyInit | null | undefined;
        const fetchFn: typeof fetch = (input, init) => {
          if (typeof input !== "string") {
            throw new TypeError("Expected a string URL.");
          }

          requestUrl = input;
          requestMethod = init?.method ?? "";
          requestHeaders = init?.headers;
          requestBody = init?.body;

          return Promise.resolve(Response.json({
            extra: "ignored",
            value: "ok",
          }));
        };

        await expect(createClient(fetchFn)
          .request(
            "messages",
            payloadSchema,
          ))
          .resolves
          .toEqual({ value: "ok" });
        expect(requestUrl)
          .toBe(`${apiBase}/admin/messages`);
        expect(requestMethod)
          .toBe("GET");
        expect(requestHeaders)
          .toEqual({ Authorization: `Bearer ${accessToken}` });
        expect(requestBody)
          .toBeUndefined();
      },
    );

    it(
      "appends defined search parameters to the request URL",
      async () => {
        let requestUrl = "";
        const fetchFn: typeof fetch = (input) => {
          if (typeof input !== "string") {
            throw new TypeError("Expected a string URL.");
          }

          requestUrl = input;

          return Promise.resolve(Response.json({ value: "ok" }));
        };

        await createClient(fetchFn)
          .request(
            "messages",
            payloadSchema,
            {
              searchParams: {
                cursor: "next-page",
                ignored: undefined,
              },
            },
          );
        expect(requestUrl)
          .toBe(`${apiBase}/admin/messages?cursor=next-page`);
      },
    );

    it(
      "sends JSON only when the request has a body",
      async () => {
        let requestHeaders: HeadersInit | undefined;
        let requestBody: BodyInit | null | undefined;
        const fetchFn: typeof fetch = (_input, init) => {
          requestHeaders = init?.headers;
          requestBody = init?.body;

          return Promise.resolve(Response.json({ value: "sent" }));
        };

        await createClient(fetchFn)
          .request(
            "reply",
            payloadSchema,
            {
              body: { text: "hello" },
              messageId: "message/1",
              method: "POST",
            },
          );

        expect(requestHeaders)
          .toEqual({
            "Authorization": `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          });
        expect(requestBody)
          .toBe(JSON.stringify({ text: "hello" }));
      },
    );

    it(
      "clears the session and reports an expired session after a 401",
      async () => {
        let unauthorizedCalls = 0;
        const onUnauthorized = (): Promise<void> => {
          unauthorizedCalls += 1;

          return Promise.resolve();
        };

        await expect(createClient(
          fetchUnauthorized,
          onUnauthorized,
        )
          .request(
            "messages",
            payloadSchema,
          ))
          .rejects
          .toEqual(expect.objectContaining({
            message: "translated:auth:sessionExpired",
            name: "AdminApiError",
            status: 401,
          }));
        expect(unauthorizedCalls)
          .toBe(1);
      },
    );

    it(
      "uses the resolved error message for other failed responses",
      async () => {
        let unauthorizedCalls = 0;

        await initI18next();

        try {
          await createClient(
            fetchUnknownError,
            () => {
              unauthorizedCalls += 1;

              return Promise.resolve();
            },
          )
            .request(
              "messages",
              payloadSchema,
            );
          throw new Error("Expected the request to fail.");
        }
        catch (error) {
          expect(error)
            .toBeInstanceOf(AdminApiError);
          expect(error)
            .toMatchObject({
              message: "translated:common:operationFailed",
              status: 400,
            });
        }

        expect(unauthorizedCalls)
          .toBe(0);
      },
    );
  },
);
