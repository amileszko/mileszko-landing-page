import { PutObjectCommand } from "@aws-sdk/client-s3";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  INBOUND_EMAIL_RETENTION_SECONDS,
  MAX_MESSAGE_ID_LENGTH,
  MAX_REPLY_LENGTH,
} from "@mileszko-landing-page/inbox";
import {
  type APIGatewayProxyEventV2,
  type APIGatewayProxyResultV2,
} from "aws-lambda";
import { describe, expect, it, vi } from "vitest";

import {
  createTestAwsEnvironment,
} from "../../../../../../tests/helpers/awsFakes";
import {
  type InboundEmailAttachment,
  type InboundEmailRecord,
} from "../../../../shared/inboxRecord";
import {
  type AdminInboxHandlerDeps,
  createAdminInboxHandler,
} from "./processAdminInboxRequest";

const TABLE = "InboundEmails";
const CONTACT_TABLE = "ContactMessages";
const BUCKET = "inbound-mail";
const CORS_ORIGIN = "https://admin.mileszko.pl";
const REDIRECT_URI = "https://admin.mileszko.pl/";
const COGNITO_CLIENT_ID = "cognito-client";
const COGNITO_DOMAIN = "https://auth.mileszko.pl";
const MAIL_DOMAIN = "mileszko.pl";
const MAIL_FROM_EMAIL = "kontakt@b2b.mileszko.pl";
const MAIL_FROM_NAME = "Amadeusz Mileszko";
const SES_CONFIGURATION_SET = "ses-config";
const FIXED_NOW = new Date("2026-02-03T04:05:06.000Z");
const ATTACHMENT_DISPOSITION =
  /^attachment; filename="[^"\r\n]+"; filename\*=UTF-8''[^\r\n]+$/u;

interface BuildEventOptions {
  body?: string
  claims?: boolean
  method?: string
  path: string
  query?: Record<string, string>
}

interface JsonResponse {
  body: string
  headers: Record<string, string>
  statusCode: number
}

const createEnvironment = () => createTestAwsEnvironment({
  buckets: [BUCKET],
  tables: {
    [CONTACT_TABLE]: { partitionKey: "Id" },
    [TABLE]: {
      indexes: {
        MailboxReceivedAt: {
          partitionKey: "Mailbox",
          sortKey: "ReceivedAt",
        },
      },
      partitionKey: "MessageId",
    },
  },
});

const createSequence = (values: string[]) => {
  let index = 0;

  return () => {
    const value = values[index];

    index += 1;

    if (!value) {
      throw new Error("UUID sequence exhausted");
    }

    return value;
  };
};

const createDeps = (
  environment: ReturnType<typeof createEnvironment>,
): AdminInboxHandlerDeps => ({
  config: {
    adminCorsOrigin: CORS_ORIGIN,
    adminRedirectUri: REDIRECT_URI,
    bucketName: BUCKET,
    cognitoClientId: COGNITO_CLIENT_ID,
    cognitoDomain: COGNITO_DOMAIN,
    contactMessagesTableName: CONTACT_TABLE,
    mailDomain: MAIL_DOMAIN,
    mailFromEmail: MAIL_FROM_EMAIL,
    mailFromName: MAIL_FROM_NAME,
    sesConfigurationSetName: SES_CONFIGURATION_SET,
    tableName: TABLE,
  },
  ddb: environment.clients.ddb,
  now: () => FIXED_NOW,
  presign: command => Promise.resolve(environment.s3.presignUrl(command)),
  s3: environment.clients.s3,
  ses: environment.clients.ses,
  uuid: createSequence(["outbound-1"]),
});

const buildEvent = ({
  body,
  claims = true,
  method = "GET",
  path,
  query,
}: BuildEventOptions): APIGatewayProxyEventV2 => ({
  body,
  isBase64Encoded: false,
  queryStringParameters: query,
  rawPath: path,
  rawQueryString: query ?
    new URLSearchParams(query)
      .toString() :
    "",
  requestContext: {
    authorizer: claims ?
      { jwt: { claims: { sub: "admin-user" } } } :
      undefined,
    http: { method },
  },
} as unknown as APIGatewayProxyEventV2);

const asJson = (response: APIGatewayProxyResultV2): JsonResponse =>
  response as JsonResponse;

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- test response typing helper
const bodyOf = <T>(response: APIGatewayProxyResultV2): T =>
  JSON.parse(asJson(response).body) as T;
const expectCors = (response: APIGatewayProxyResultV2): void => {
  expect(asJson(response).headers["Access-Control-Allow-Origin"])
    .toBe(CORS_ORIGIN);
};

const attachment = (
  overrides: Partial<InboundEmailAttachment> = {},
): InboundEmailAttachment => ({
  contentType: "application/pdf",
  filename: "cv.pdf",
  id: "0",
  s3Key: "mail/message-1/0-cv.pdf",
  size: 10,
  ...overrides,
});

const seedMessage = async (
  environment: ReturnType<typeof createEnvironment>,
  record: Partial<InboundEmailRecord> & { MessageId: string },
): Promise<void> => {
  await environment.ddb.send(new PutCommand({
    Item: {
      Attachments: [],
      Direction: "inbound",
      ExpiresAt: 0,
      From: "Client <client@example.com>",
      Mailbox: "inbox",
      ReceivedAt: "2026-01-01T00:00:00.000Z",
      ReplyTo: "client@example.com",
      Subject: "Temat",
      Text: "Treść wiadomości",
      To: MAIL_FROM_EMAIL,
      ...record,
    },
    TableName: TABLE,
  }));
};

const seedObject = async (
  environment: ReturnType<typeof createEnvironment>,
  key: string,
): Promise<void> => {
  await environment.s3.send(new PutObjectCommand({
    Body: Buffer.from("attachment-bytes"),
    Bucket: BUCKET,
    Key: key,
  }));
};

const messagePath = (messageId: string): string =>
  `/admin/messages/${encodeURIComponent(messageId)}`;

const replyPath = (messageId: string): string =>
  `/admin/messages/${encodeURIComponent(messageId)}/reply`;

describe(
  "processAdminInboxRequest",
  () => {
    it(
      "serves the public Cognito configuration without authorizer claims",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const response = await handler(buildEvent({
          claims: false,
          path: "/admin/config",
        }));

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(bodyOf(response))
          .toEqual({
            clientId: COGNITO_CLIENT_ID,
            cognitoDomain: COGNITO_DOMAIN,
            maxReplyLength: MAX_REPLY_LENGTH,
            redirectUri: REDIRECT_URI,
          });
        expectCors(response);
      },
    );

    it(
      "lists messages newest first",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            MessageId: "message-1",
            ReceivedAt: "2026-01-01T00:00:00.000Z",
            Subject: "Najstarsza",
          },
        );
        await seedMessage(
          environment,
          {
            MessageId: "message-3",
            ReceivedAt: "2026-01-03T00:00:00.000Z",
            Subject: "Najnowsza",
          },
        );
        await seedMessage(
          environment,
          {
            MessageId: "message-2",
            ReceivedAt: "2026-01-02T00:00:00.000Z",
            Subject: "Środkowa",
          },
        );

        const response = await handler(buildEvent({ path: "/admin/messages" }));
        const body = bodyOf<{ messages: { Subject: string }[] }>(response);

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(body.messages.map(message => message.Subject))
          .toEqual([
            "Najnowsza",
            "Środkowa",
            "Najstarsza",
          ]);
        expectCors(response);
      },
    );

    it(
      "paginates with limit and nextCursor",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        for (let index = 1; index <= 3; index += 1) {
          await seedMessage(
            environment,
            {
              MessageId: `message-${index}`,
              ReceivedAt: `2026-01-0${index}T00:00:00.000Z`,
            },
          );
        }

        const firstPage = await handler(buildEvent({
          path: "/admin/messages",
          query: { limit: "2" },
        }));
        const firstBody = bodyOf<{
          messages: { MessageId: string }[]
          nextCursor?: string
        }>(firstPage);

        expect(firstBody.messages)
          .toHaveLength(2);
        expect(firstBody.messages.map(message => message.MessageId))
          .toEqual(["message-3", "message-2"]);
        expect(firstBody.nextCursor)
          .toEqual(expect.any(String));

        const secondPage = await handler(buildEvent({
          path: "/admin/messages",
          query: {
            cursor: firstBody.nextCursor ?? "",
            limit: "2",
          },
        }));
        const secondBody = bodyOf<{
          messages: { MessageId: string }[]
          nextCursor?: string
        }>(secondPage);

        expect(secondBody.messages.map(message => message.MessageId))
          .toEqual(["message-1"]);
        expect(secondBody.nextCursor)
          .toBeUndefined();
      },
    );

    it(
      "filters messages by direction",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            Direction: "inbound",
            MessageId: "inbound-1",
          },
        );
        await seedMessage(
          environment,
          {
            Direction: "outbound",
            MessageId: "outbound-1",
          },
        );

        const response = await handler(buildEvent({
          path: "/admin/messages",
          query: { direction: "outbound" },
        }));
        const body = bodyOf<{ messages: { Direction: string }[] }>(response);

        expect(body.messages)
          .toEqual([
            expect.objectContaining({ Direction: "outbound" }),
          ]);
      },
    );

    it(
      "keeps scanning pages until a direction-filtered page is full",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        for (const [messageId, direction, receivedAt] of [
          ["outbound-newest", "outbound", "2026-01-04T00:00:00.000Z"],
          ["outbound-older", "outbound", "2026-01-03T00:00:00.000Z"],
          ["inbound-newest", "inbound", "2026-01-02T00:00:00.000Z"],
          ["inbound-oldest", "inbound", "2026-01-01T00:00:00.000Z"],
        ] as const) {
          await seedMessage(
            environment,
            {
              Direction: direction,
              MessageId: messageId,
              ReceivedAt: receivedAt,
            },
          );
        }

        const firstPage = await handler(buildEvent({
          path: "/admin/messages",
          query: {
            direction: "inbound",
            limit: "1",
          },
        }));
        const firstBody = bodyOf<{
          messages: { MessageId: string }[]
          nextCursor?: string
        }>(firstPage);

        expect(firstBody.messages.map(message => message.MessageId))
          .toEqual(["inbound-newest"]);
        expect(firstBody.nextCursor)
          .toEqual(expect.any(String));
        expect(JSON.parse(Buffer.from(
          firstBody.nextCursor ?? "",
          "base64url",
        )
          .toString("utf8")))
          .toEqual({
            Mailbox: "inbox",
            MessageId: "inbound-newest",
            ReceivedAt: "2026-01-02T00:00:00.000Z",
          });

        const secondPage = await handler(buildEvent({
          path: "/admin/messages",
          query: {
            cursor: firstBody.nextCursor ?? "",
            direction: "inbound",
            limit: "1",
          },
        }));
        const secondBody = bodyOf<{
          messages: { MessageId: string }[]
          nextCursor?: string
        }>(secondPage);

        expect(secondBody.messages.map(message => message.MessageId))
          .toEqual(["inbound-oldest"]);
        expect(secondBody.nextCursor)
          .toBeUndefined();
      },
    );

    it.each<Record<string, string>>([
      { direction: "sideways" },
      { limit: "0" },
      { limit: "51" },
      { limit: "abc" },
      { cursor: "not-a-cursor" },
    ])(
      "rejects malformed list query %o",
      async (query) => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const response = await handler(buildEvent({
          path: "/admin/messages",
          query,
        }));

        expect(asJson(response).statusCode)
          .toBe(400);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("INVALID_QUERY");
        expectCors(response);
      },
    );

    it(
      "returns message detail with hardened presigned attachment URLs",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const attachments = [
          attachment(),
          attachment({
            contentType: "text/html",
            filename: "page.html",
            id: "1",
            s3Key: "mail/message-1/1-page.html",
          }),
          attachment({
            contentType: "image/png",
            filename: "evil\"\r\nX.png",
            id: "2",
            s3Key: "mail/message-1/2-evil.png",
          }),
        ];

        await seedMessage(
          environment,
          {
            Attachments: attachments,
            MessageId: "message-1",
          },
        );

        const response = await handler(buildEvent({
          path: messagePath("message-1"),
        }));
        const body = bodyOf<{
          attachments: { filename: string, id: string, url: string }[]
        }>(response);

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(body.attachments)
          .toHaveLength(3);

        const presigned = environment.s3.presigned;

        expect(presigned[0].input.ResponseContentDisposition)
          .toBe("attachment; filename=\"cv.pdf\"; filename*=UTF-8''cv.pdf");
        expect(presigned[0].input.ResponseContentType)
          .toBe("application/pdf");
        expect(presigned[1].input.ResponseContentType)
          .toBe("application/octet-stream");
        expect(presigned[2].input.ResponseContentDisposition)
          .toBe("attachment; filename=\"evil_X.png\"; filename*=UTF-8''evil_X.png");
        expect(presigned[2].input.ResponseContentType)
          .toBe("image/png");

        for (const command of presigned) {
          expect(command.input.ResponseContentDisposition)
            .toMatch(ATTACHMENT_DISPOSITION);
        }

        expect(body.attachments[0].url)
          .toContain("response-content-disposition=attachment");
        expect(body.attachments[1].url)
          .toContain(
            "response-content-type=application%2Foctet-stream",
          );
      },
    );

    it(
      "does not presign attachments for quarantined messages",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            Attachments: [
              attachment(),
              attachment({
                filename: "scan.pdf",
                id: "1",
                s3Key: "mail/message-1/1-scan.pdf",
              }),
            ],
            MessageId: "message-1",
            Quarantined: true,
          },
        );

        const response = await handler(buildEvent({
          path: messagePath("message-1"),
        }));
        const body = bodyOf<{
          attachments: { filename: string, id: string, url: string }[]
          message: { Quarantined?: boolean }
        }>(response);

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(body.message.Quarantined)
          .toBe(true);
        expect(body.attachments)
          .toEqual([
            {
              filename: "cv.pdf",
              id: "0",
              url: "",
            },
            {
              filename: "scan.pdf",
              id: "1",
              url: "",
            },
          ]);
        expect(environment.s3.presigned)
          .toEqual([]);
      },
    );

    it(
      "resolves RFC 5322 message ids containing @ and / (BUG-01)",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const messageId = "CABx+123/456@mail.gmail.com";

        await seedMessage(
          environment,
          {
            MessageId: messageId,
            Subject: "RFC message",
          },
        );

        const response = await handler(buildEvent({
          path: messagePath(messageId),
        }));

        expect(asJson(response).statusCode)
          .toBe(200);

        const detail = bodyOf<{ message: { MessageId: string } }>(response);

        expect(detail.message.MessageId)
          .toBe(messageId);
      },
    );

    it(
      "emits an ASCII fallback and RFC 5987 filename for Polish attachments",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            Attachments: [attachment({
              filename: "załącznik_wycena.pdf",
              s3Key: "mail/message-1/0-załącznik_wycena.pdf",
            })],
            MessageId: "message-1",
          },
        );

        const response = await handler(buildEvent({
          path: messagePath("message-1"),
        }));

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(environment.s3.presigned[0].input.ResponseContentDisposition)
          .toBe(
            "attachment; filename=\"za__cznik_wycena.pdf\"; filename*=UTF-8''za%C5%82%C4%85cznik_wycena.pdf",
          );
      },
    );

    it(
      "rejects malformed percent-encoding with a structured 400",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const response = await handler(buildEvent({
          path: "/admin/messages/%E0%A4%A",
        }));

        expect(asJson(response).statusCode)
          .toBe(400);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("MESSAGE_ID_INVALID");
        expectCors(response);
      },
    );

    it(
      "returns 404 with CORS for a missing message",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const response = await handler(buildEvent({
          path: messagePath("missing-message"),
        }));

        expect(asJson(response).statusCode)
          .toBe(404);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("MESSAGE_NOT_FOUND");
        expectCors(response);
      },
    );

    it(
      "returns a CORS-enabled 500 on unexpected dependency failures",
      async () => {
        const environment = createEnvironment();
        const deps = createDeps(environment);
        const consoleError = vi.spyOn(console, "error")
          .mockReturnValue(undefined);
        const handler = createAdminInboxHandler({
          ...deps,
          ddb: {
            send: () => Promise.reject(new Error("table-secret is down")),
          },
        });

        try {
          const response = await handler(buildEvent({
            path: "/admin/messages",
          }));

          expect(asJson(response).statusCode)
            .toBe(500);
          expect(bodyOf(response))
            .toEqual({
              code: "INTERNAL_ERROR",
              message: "Internal error.",
            });
          expectCors(response);
          expect(asJson(response).headers["Cache-Control"])
            .toBe("no-store");
          expect(asJson(response).headers.Vary)
            .toBe("Origin");
          expect(consoleError)
            .toHaveBeenCalledWith(
              "Admin inbox request failed:",
              "Error: table-secret is down",
            );
        }
        finally {
          consoleError.mockRestore();
        }
      },
    );

    it(
      "projects quarantine state and auth verdicts in list and detail",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            AuthVerdict: {
              dkim: "pass",
              spf: "fail",
            },
            MessageId: "quarantined-1",
            Quarantined: true,
            ReceivedAt: "2026-01-02T00:00:00.000Z",
          },
        );
        await seedMessage(
          environment,
          {
            MessageId: "clean-1",
            ReceivedAt: "2026-01-01T00:00:00.000Z",
          },
        );

        const listResponse = await handler(buildEvent({
          path: "/admin/messages",
        }));
        const list = bodyOf<{
          messages: Record<string, unknown>[]
        }>(listResponse);
        const quarantined = list.messages.find(
          message => message.MessageId === "quarantined-1",
        );
        const clean = list.messages.find(
          message => message.MessageId === "clean-1",
        );

        expect(quarantined)
          .toMatchObject({
            AuthVerdict: {
              dkim: "pass",
              spf: "fail",
            },
            Quarantined: true,
          });
        expect(clean?.Quarantined)
          .toBeUndefined();
        expect(clean?.AuthVerdict)
          .toBeUndefined();

        const detailResponse = await handler(buildEvent({
          path: messagePath("quarantined-1"),
        }));
        const detail = bodyOf<{
          message: Record<string, unknown>
        }>(detailResponse);

        expect(detail.message)
          .toMatchObject({
            AuthVerdict: {
              dkim: "pass",
              spf: "fail",
            },
            Quarantined: true,
          });
      },
    );

    it(
      "sends a reply with threading headers and persists the outbound record",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const messageId = "CABx+123/456@mail.gmail.com";

        await seedMessage(
          environment,
          {
            MessageId: messageId,
            Subject: "Temat klienta",
          },
        );

        const response = await handler(buildEvent({
          body: JSON.stringify({ text: "Dziękuję za wiadomość." }),
          method: "POST",
          path: replyPath(messageId),
        }));

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(bodyOf(response))
          .toEqual({ ok: true });

        const sent = environment.ses.outbox[0];
        const raw = Buffer.from(sent.Content?.Raw?.Data ?? [])
          .toString("utf8");

        expect(raw)
          .toContain(`In-Reply-To: <${messageId}>`);
        expect(raw)
          .toContain(`References: <${messageId}>`);
        expect(raw)
          .toContain("Subject: =?UTF-8?B?");
        expect(raw)
          .toContain("To: client@example.com");
        expect(raw)
          .toContain("MIME-Version: 1.0");
        expect(raw)
          .toContain("Content-Type: text/plain; charset=UTF-8");
        expect(raw)
          .toContain("Content-Transfer-Encoding: base64");
        expect(raw)
          .toContain("Message-ID: <outbound-1@mileszko.pl>");
        expect(raw)
          .toContain("From: =?UTF-8?B?");
        const rawBody = raw.split("\r\n\r\n")[1] ?? "";
        expect(Buffer.from(rawBody.trim(), "base64")
          .toString("utf8"))
          .toBe("Dziękuję za wiadomość.");
        expect(sent.Destination?.ToAddresses)
          .toEqual(["client@example.com"]);

        const outbound = environment.ddb.items(TABLE)
          .find(item => item.MessageId === "outbound-1");

        expect(outbound)
          .toMatchObject({
            Attachments: [],
            Direction: "outbound",
            From: `"${MAIL_FROM_NAME}" <${MAIL_FROM_EMAIL}>`,
            ReplyTo: "client@example.com",
            Subject: "Re: Temat klienta",
            Text: "Dziękuję za wiadomość.",
            To: "client@example.com",
          });
        expect(outbound?.ExpiresAt)
          .toBe(
            Math.floor(FIXED_NOW.getTime() / 1000) +
            INBOUND_EMAIL_RETENTION_SECONDS,
          );
      },
    );

    it(
      "threads replies with the original RFC message id for collision-suffixed records",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const storageId = "duplicate#collision-1";
        const rfcMessageId = "duplicate@mail.gmail.com";

        await seedMessage(
          environment,
          {
            MessageId: storageId,
            RfcMessageId: rfcMessageId,
          },
        );

        await handler(buildEvent({
          body: JSON.stringify({ text: "Odpowiedź" }),
          method: "POST",
          path: replyPath(storageId),
        }));

        const raw = Buffer.from(
          environment.ses.outbox[0].Content?.Raw?.Data ?? [],
        )
          .toString("utf8");

        expect(raw)
          .toContain(`In-Reply-To: <${rfcMessageId}>`);
        expect(raw)
          .toContain(`References: <${rfcMessageId}>`);
      },
    );

    it(
      "returns 400 with CORS for malformed reply JSON (BUG-07)",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          { MessageId: "message-1" },
        );

        const response = await handler(buildEvent({
          body: "{not-json",
          method: "POST",
          path: replyPath("message-1"),
        }));

        expect(asJson(response).statusCode)
          .toBe(400);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("INVALID_JSON");
        expectCors(response);
        expect(environment.ses.outbox)
          .toEqual([]);
      },
    );

    it(
      "rejects empty and oversized replies",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          { MessageId: "message-1" },
        );

        const emptyBody = JSON.stringify({ text: " ".repeat(3) });
        const oversizedBody = JSON.stringify({
          text: "x".repeat(MAX_REPLY_LENGTH + 1),
        });
        const empty = await handler(buildEvent({
          body: emptyBody,
          method: "POST",
          path: replyPath("message-1"),
        }));
        const oversized = await handler(buildEvent({
          body: oversizedBody,
          method: "POST",
          path: replyPath("message-1"),
        }));

        for (const response of [
          empty,
          oversized,
        ]) {
          expect(asJson(response).statusCode)
            .toBe(400);
          expect(bodyOf<{ code: string }>(response).code)
            .toBe("REPLY_INVALID");
        }
      },
    );

    it(
      "rejects replies to missing and outbound messages",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            Direction: "outbound",
            MessageId: "outbound-message",
          },
        );

        const missing = await handler(buildEvent({
          body: JSON.stringify({ text: "Odpowiedź" }),
          method: "POST",
          path: replyPath("missing-message"),
        }));
        const outbound = await handler(buildEvent({
          body: JSON.stringify({ text: "Odpowiedź" }),
          method: "POST",
          path: replyPath("outbound-message"),
        }));

        expect(asJson(missing).statusCode)
          .toBe(404);
        expect(bodyOf<{ code: string }>(missing).code)
          .toBe("MESSAGE_NOT_FOUND");
        expect(asJson(outbound).statusCode)
          .toBe(400);
        expect(bodyOf<{ code: string }>(outbound).code)
          .toBe("ONLY_INBOUND_REPLY");
      },
    );

    it(
      "deletes the message, attachments and linked contact record",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const attachmentKey = "mail/message-1/0-cv.pdf";
        const bodyKey = "mail/message-1/raw.eml";

        await seedMessage(
          environment,
          {
            Attachments: [attachment({ s3Key: attachmentKey })],
            ContactMessageId: "contact-1",
            MessageId: "message-1",
            S3Key: bodyKey,
            Source: "contact-form",
          },
        );
        await seedObject(
          environment,
          attachmentKey,
        );
        await seedObject(
          environment,
          bodyKey,
        );
        await environment.ddb.send(new PutCommand({
          Item: { Id: "contact-1" },
          TableName: CONTACT_TABLE,
        }));

        const response = await handler(buildEvent({
          method: "DELETE",
          path: messagePath("message-1"),
        }));

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(environment.ddb.items(TABLE))
          .toEqual([]);
        expect(environment.ddb.items(CONTACT_TABLE))
          .toEqual([]);
        expect(environment.s3.keys(BUCKET))
          .toEqual([]);
      },
    );

    it(
      "deletes outbound messages and RFC message ids",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const messageId = "CABx+123/456@mail.gmail.com";

        await seedMessage(
          environment,
          {
            Direction: "outbound",
            MessageId: messageId,
          },
        );

        const response = await handler(buildEvent({
          method: "DELETE",
          path: messagePath(messageId),
        }));

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(environment.ddb.items(TABLE))
          .toEqual([]);
      },
    );

    it(
      "returns 404 when deleting a missing message instead of a silent 200",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const response = await handler(buildEvent({
          method: "DELETE",
          path: messagePath("missing-message"),
        }));

        expect(asJson(response).statusCode)
          .toBe(404);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("MESSAGE_NOT_FOUND");
      },
    );

    it.each([
      {
        allow: "GET",
        method: "POST",
        path: "/admin/messages",
      },
      {
        allow: "GET",
        method: "PUT",
        path: "/admin/messages/message-1",
      },
      {
        allow: "POST",
        method: "GET",
        path: "/admin/messages/message-1/reply",
      },
      {
        allow: "GET",
        method: "POST",
        path: "/admin/config",
      },
    ])(
      "returns 405 with Allow for $method $path",
      async ({ allow, method, path }) => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const response = await handler(buildEvent({
          method,
          path,
        }));

        expect(asJson(response).statusCode)
          .toBe(405);
        expect(asJson(response).headers.Allow)
          .toContain(allow);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("METHOD_NOT_ALLOWED");
        expectCors(response);
      },
    );

    it(
      "returns 404 for unknown routes and 401 without claims",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        const unknown = await handler(buildEvent({ path: "/admin/unknown" }));
        const unauthorized = await handler(buildEvent({
          claims: false,
          path: "/admin/messages",
        }));

        expect(asJson(unknown).statusCode)
          .toBe(404);
        expect(bodyOf<{ code: string }>(unknown).code)
          .toBe("NOT_FOUND");
        expect(asJson(unauthorized).statusCode)
          .toBe(401);
        expect(bodyOf<{ code: string }>(unauthorized).code)
          .toBe("UNAUTHORIZED");
        expectCors(unauthorized);
      },
    );

    it(
      "answers OPTIONS preflight with CORS and allowed methods",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const response = await handler(buildEvent({
          claims: false,
          method: "OPTIONS",
          path: "/admin/messages",
        }));

        expect(asJson(response).statusCode)
          .toBe(204);
        expect(asJson(response).headers["Access-Control-Allow-Methods"])
          .toContain("GET");
        expect(asJson(response).headers["Access-Control-Allow-Origin"])
          .toBe(CORS_ORIGIN);
      },
    );

    it(
      "uses exact response headers for JSON and preflight responses",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const configResponse = asJson(await handler(buildEvent({
          claims: false,
          path: "/admin/config",
        })));
        const listResponse = asJson(await handler(buildEvent({
          path: "/admin/messages",
        })));
        const optionsResponse = asJson(await handler(buildEvent({
          claims: false,
          method: "OPTIONS",
          path: "/admin/messages",
        })));

        expect(configResponse.headers)
          .toEqual({
            "Access-Control-Allow-Origin": CORS_ORIGIN,
            "Cache-Control": "no-store",
            "Content-Type": "application/json",
            "Vary": "Origin",
          });
        expect(listResponse.headers)
          .toEqual({
            "Access-Control-Allow-Origin": CORS_ORIGIN,
            "Cache-Control": "no-store",
            "Content-Type": "application/json",
            "Vary": "Origin",
          });
        expect(optionsResponse.headers)
          .toEqual({
            "Access-Control-Allow-Headers": "authorization, content-type",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Origin": CORS_ORIGIN,
            "Cache-Control": "no-store",
            "Vary": "Origin",
          });
        expect(optionsResponse.body)
          .toBe("");
      },
    );

    it(
      "normalizes trailing slashes and encoded admin routes",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        for (const path of [
          "/admin/messages///",
          "/%61dmin/%6dessages",
        ]) {
          const response = await handler(buildEvent({ path }));

          expect(asJson(response).statusCode)
            .toBe(200);
          expect(bodyOf<{ messages: unknown[] }>(response).messages)
            .toEqual([]);
        }

        for (const path of [
          "/admin",
          "/admin/config/extra",
          "/admin/messages/message-1/extra",
          "/admin/messages/message-1/reply/extra",
          "/admin/other",
        ]) {
          const response = await handler(buildEvent({ path }));

          expect(asJson(response).statusCode)
            .toBe(404);
          expect(bodyOf<{ code: string }>(response).code)
            .toBe("NOT_FOUND");
        }
      },
    );

    it(
      "does not treat an empty path segment as a reply id",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const response = await handler(buildEvent({
          path: "/admin/messages//reply",
        }));

        expect(asJson(response).statusCode)
          .toBe(400);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("MESSAGE_ID_REQUIRED");
        expectCors(response);
      },
    );

    it(
      "rejects message ids above the contract length limit",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));
        const messageId = "a".repeat(MAX_MESSAGE_ID_LENGTH + 1);
        const response = await handler(buildEvent({
          path: messagePath(messageId),
        }));

        expect(asJson(response).statusCode)
          .toBe(400);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("MESSAGE_ID_INVALID");
        expectCors(response);
      },
    );

    it(
      "rejects malformed list query parameters with INVALID_QUERY",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        const invalidQueries: Record<string, string>[] = [
          { limit: "abc" },
          { limit: "0" },
          { limit: "51" },
          { direction: "sideways" },
          { cursor: "%%%" },
          {
            cursor: Buffer.from("{}")
              .toString("base64url"),
          },
          {
            cursor: Buffer.from(JSON.stringify({
              Mailbox: "inbox",
            }))
              .toString("base64url"),
          },
          {
            cursor: Buffer.from(JSON.stringify({
              Extra: true,
              Mailbox: "inbox",
              MessageId: "message-1",
              ReceivedAt: "2026-01-01T00:00:00.000Z",
            }))
              .toString("base64url"),
          },
          {
            cursor: Buffer.from(JSON.stringify({
              Mailbox: "archive",
              MessageId: "message-1",
              ReceivedAt: "2026-01-01T00:00:00.000Z",
            }))
              .toString("base64url"),
          },
          {
            cursor: Buffer.from(JSON.stringify({
              Mailbox: "inbox",
              MessageId: "message-1",
              ReceivedAt: 1,
            }))
              .toString("base64url"),
          },
          {
            cursor: Buffer.from(JSON.stringify({
              Mailbox: "inbox",
              MessageId: "",
              ReceivedAt: "2026-01-01T00:00:00.000Z",
            }))
              .toString("base64url"),
          },
          {
            cursor: Buffer.from(JSON.stringify({
              Mailbox: "inbox",
              MessageId: "a".repeat(MAX_MESSAGE_ID_LENGTH + 1),
              ReceivedAt: "2026-01-01T00:00:00.000Z",
            }))
              .toString("base64url"),
          },
          {
            cursor: Buffer.from("null")
              .toString("base64url"),
          },
          {
            cursor: Buffer.from("[]")
              .toString("base64url"),
          },
        ];

        for (const query of invalidQueries) {
          const response = await handler(buildEvent({
            path: "/admin/messages",
            query,
          }));

          expect(asJson(response).statusCode)
            .toBe(400);
          expect(bodyOf<{ code: string }>(response).code)
            .toBe("INVALID_QUERY");
        }
      },
    );

    it(
      "accepts the minimum list limit and filters by direction",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            Direction: "inbound",
            MessageId: "inbound-1",
            ReceivedAt: "2026-01-02T00:00:00.000Z",
          },
        );
        await seedMessage(
          environment,
          {
            Direction: "outbound",
            MessageId: "outbound-1",
            ReceivedAt: "2026-01-03T00:00:00.000Z",
          },
        );

        const response = await handler(buildEvent({
          path: "/admin/messages",
          query: {
            direction: "outbound",
            limit: "1",
          },
        }));
        const body = bodyOf<{ messages: { Direction: string }[] }>(response);

        expect(body.messages)
          .toHaveLength(1);
        expect(body.messages[0].Direction)
          .toBe("outbound");
      },
    );

    it(
      "does not double the reply prefix and falls back to the From address",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            MessageId: "reply-target",
            ReplyTo: "",
            Subject: "Re: Istniejący temat",
          },
        );

        const response = await handler(buildEvent({
          body: JSON.stringify({ text: "Odpowiedź" }),
          method: "POST",
          path: replyPath("reply-target"),
        }));

        expect(asJson(response).statusCode)
          .toBe(200);

        const sent = environment.ses.outbox[0];

        expect(sent.Destination?.ToAddresses)
          .toEqual(["client@example.com"]);

        const outbound = environment.ddb.items(TABLE)
          .find(item => item.MessageId === "outbound-1");

        expect(outbound?.Subject)
          .toBe("Re: Istniejący temat");
        expect(outbound?.InReplyTo)
          .toBe("reply-target");
        expect(outbound?.ThreadId)
          .toBe("reply-target");

        const listed = await handler(buildEvent({
          method: "GET",
          path: "/admin/messages",
        }));
        const listedOutbound = bodyOf<{
          messages: {
            InReplyTo?: string
            MessageId: string
            ThreadId?: string
            To?: string
          }[]
        }>(listed).messages
          .find(item => item.MessageId === "outbound-1");

        expect(listedOutbound)
          .toMatchObject({
            InReplyTo: "reply-target",
            ThreadId: "reply-target",
            To: "client@example.com",
          });
      },
    );

    it(
      "rejects replies when the original message has no usable address",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          {
            From: "not-an-address",
            MessageId: "no-address",
            ReplyTo: "also-not-an-address",
          },
        );

        const response = await handler(buildEvent({
          body: JSON.stringify({ text: "Odpowiedź" }),
          method: "POST",
          path: replyPath("no-address"),
        }));

        expect(asJson(response).statusCode)
          .toBe(400);
        expect(bodyOf<{ code: string }>(response).code)
          .toBe("NO_REPLY_ADDRESS");
      },
    );

    it(
      "returns an exact deleted acknowledgement",
      async () => {
        const environment = createEnvironment();
        const handler = createAdminInboxHandler(createDeps(environment));

        await seedMessage(
          environment,
          { MessageId: "delete-me" },
        );

        const response = await handler(buildEvent({
          method: "DELETE",
          path: messagePath("delete-me"),
        }));

        expect(asJson(response).statusCode)
          .toBe(200);
        expect(bodyOf(response))
          .toEqual({ ok: true });
      },
    );
  },
);
