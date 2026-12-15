import { type GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { CONTACT_MESSAGES_PATH } from "@mileszko-landing-page/contact";
import {
  ADMIN_CONFIG_PATH,
  ADMIN_MESSAGES_PATH,
  INBOUND_EMAILS_PARTITION_KEY,
} from "@mileszko-landing-page/inbox";
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

import {
  type DeliveredEmailTemplates,
} from "../../api/src/modules/contact/emails/deliveredEmail";
import {
  createContactMessageHandler,
} from "../../api/src/modules/contact/handlers/contactMessage/processContactMessage";
import {
  createDeliveredEmailHandler,
} from "../../api/src/modules/contact/handlers/deliveredEmail/processDeliveredEmail";
import {
  createNotificationEmailHandler,
} from "../../api/src/modules/contact/handlers/notificationEmail/processNotificationEmail";
import {
  createAdminInboxHandler,
} from "../../api/src/modules/inbox/handlers/adminInbox/processAdminInboxRequest";
import {
  createInboundEmailProcessor,
} from "../../api/src/modules/inbox/handlers/inboundEmail/processInboundEmail";
import {
  createTestAwsEnvironment,
  type FakeS3Object,
} from "../helpers/awsFakes";

const PORT = 4175;
const WEBSITE_ORIGIN = "http://127.0.0.1:4173";
const ADMIN_ORIGIN = process.env.E2E_ADMIN_ORIGIN ?? "http://127.0.0.1:4174";
const CONTACT_TABLE = "ContactMessages";
const INBOUND_TABLE = "InboundEmails";
const CONTACT_BUCKET = "contact-attachments";
const INBOUND_BUCKET = "inbound-mail";
const SNS_TOPIC = "arn:aws:sns:local:000000000000:contact";
const MAIL_FROM = "kontakt@b2b.mileszko.pl";

const templatesRoot = path.resolve("api/dist");
const readTemplate = (relative: string): string => fs.readFileSync(
  path.join(
    templatesRoot,
    relative,
  ),
  "utf8",
);
const deliveredTemplates: DeliveredEmailTemplates = {
  configuratorHtml: readTemplate(
    "contactMessageDeliveredEmailHandler/templates/contact-message-delivered-configurator.html",
  ),
  configuratorText: readTemplate(
    "contactMessageDeliveredEmailHandler/templates/contact-message-delivered-configurator.txt",
  ),
  standardHtml: readTemplate(
    "contactMessageDeliveredEmailHandler/templates/contact-message-delivered.html",
  ),
  standardText: readTemplate(
    "contactMessageDeliveredEmailHandler/templates/contact-message-delivered.txt",
  ),
};
const notificationTemplates = {
  html: readTemplate(
    "contactMessageNotificationEmailHandler/templates/contact-message-notification.html",
  ),
  text: readTemplate(
    "contactMessageNotificationEmailHandler/templates/contact-message-notification.txt",
  ),
};

const presign = (command: GetObjectCommand): Promise<string> => {
  const parameters = new URLSearchParams({
    bucket: command.input.Bucket ?? "",
    key: command.input.Key ?? "",
  });

  if (command.input.ResponseContentDisposition) {
    parameters.set(
      "disposition",
      command.input.ResponseContentDisposition,
    );
  }

  if (command.input.ResponseContentType) {
    parameters.set(
      "contentType",
      command.input.ResponseContentType,
    );
  }

  return Promise.resolve(
    `http://127.0.0.1:${PORT}/__test__/s3-presigned?${parameters.toString()}`,
  );
};

interface LocalStack {
  adminHandler: ReturnType<typeof createAdminInboxHandler>
  contactHandler: ReturnType<typeof createContactMessageHandler>
  environment: ReturnType<typeof createTestAwsEnvironment>
  inboundHandler: ReturnType<typeof createInboundEmailProcessor>
  oauthCodes: Map<string, {
    clientId: string
    codeChallenge: string
    redirectUri: string
  }>
  tokens: Set<string>
}

const createLocalStack = (): LocalStack => {
  const environment = createTestAwsEnvironment({
    buckets: [
      CONTACT_BUCKET,
      INBOUND_BUCKET,
    ],
    tables: {
      [CONTACT_TABLE]: { partitionKey: "Id" },
      [INBOUND_TABLE]: {
        indexes: {
          MailboxReceivedAt: {
            partitionKey: "Mailbox",
            sortKey: "ReceivedAt",
          },
        },
        partitionKey: INBOUND_EMAILS_PARTITION_KEY,
      },
    },
  });

  const deliveredHandler = createDeliveredEmailHandler({
    config: {
      sesConfigurationSetName: "local-config-set",
      sesSenderEmail: MAIL_FROM,
      websiteUrl: WEBSITE_ORIGIN,
    },
    ses: environment.clients.ses,
    templates: deliveredTemplates,
  });
  const notificationHandler = createNotificationEmailHandler({
    config: {
      recipientEmail: "owner@example.com",
      replyToEmail: MAIL_FROM,
      senderEmail: MAIL_FROM,
      sesConfigurationSetName: "local-config-set",
    },
    ses: environment.clients.ses,
    templates: notificationTemplates,
  });
  let lastInboundAt = 0;
  const inboundNow = (): Date => {
    lastInboundAt = Math.max(Date.now(), lastInboundAt + 1);

    return new Date(lastInboundAt);
  };
  const inboundHandler = createInboundEmailProcessor({
    config: {
      bucketName: INBOUND_BUCKET,
      tableName: INBOUND_TABLE,
    },
    ddb: environment.clients.ddb,
    kms: environment.clients.kms,
    now: inboundNow,
    s3: environment.clients.s3,
  });

  environment.sns.subscribe(async (message) => {
    const event = {
      Records: [
        {
          Sns: {
            Message: message.Message,
            MessageId: "local-sns",
          },
        },
      ],
    } as unknown as Parameters<typeof deliveredHandler>[0];

    await deliveredHandler(event);
    await notificationHandler(event);
  });

  const contactHandler = createContactMessageHandler({
    config: {
      contactEmail: MAIL_FROM,
      dynamoDbTableName: CONTACT_TABLE,
      inboundEmailTableName: INBOUND_TABLE,
      s3BucketName: CONTACT_BUCKET,
      snsTopicArn: SNS_TOPIC,
      websiteUrl: WEBSITE_ORIGIN,
    },
    ddb: environment.clients.ddb,
    s3: environment.clients.s3,
    sns: environment.clients.sns,
  });
  const adminHandler = createAdminInboxHandler({
    config: {
      adminCorsOrigin: ADMIN_ORIGIN,
      adminRedirectUri: `${ADMIN_ORIGIN}/`,
      bucketName: INBOUND_BUCKET,
      cognitoClientId: "local-client",
      cognitoDomain: `http://127.0.0.1:${PORT}/__test__/oauth`,
      contactMessagesTableName: CONTACT_TABLE,
      mailDomain: "b2b.mileszko.pl",
      mailFromEmail: MAIL_FROM,
      mailFromName: "Amadeusz Mileszko",
      sesConfigurationSetName: "local-config-set",
      tableName: INBOUND_TABLE,
    },
    ddb: environment.clients.ddb,
    presign,
    s3: environment.clients.s3,
    ses: environment.clients.ses,
  });
  const tokens = new Set<string>();
  const oauthCodes = new Map<string, {
    clientId: string
    codeChallenge: string
    redirectUri: string
  }>();

  return {
    adminHandler,
    contactHandler,
    environment,
    inboundHandler,
    oauthCodes,
    tokens,
  };
};

const stacks = new Map<string, LocalStack>();

const getStack = (request: http.IncomingMessage): LocalStack => {
  const header = request.headers["x-e2e-session"];
  const sessionId = typeof header === "string" && header.length > 0 ?
    header :
    "default";
  let stack = stacks.get(sessionId);

  if (!stack) {
    stack = createLocalStack();
    stacks.set(sessionId, stack);
  }

  return stack;
};

const readBody = async (request: http.IncomingMessage): Promise<Buffer> => {
  const chunks: Uint8Array[] = [];

  for await (const chunk of request) {
    chunks.push(new Uint8Array(chunk as Uint8Array));
  }

  return Buffer.concat(chunks);
};

const json = (
  response: http.ServerResponse,
  statusCode: number,
  body: unknown,
  origin: string,
): void => {
  response.writeHead(
    statusCode,
    {
      "access-control-allow-origin": origin,
      "cache-control": "no-store",
      "content-type": "application/json",
      "vary": "origin",
    },
  );
  response.end(JSON.stringify(body));
};

const toJsonSafe = (value: unknown): unknown => {
  if (
    value instanceof Uint8Array ||
    value instanceof Buffer
  ) {
    return Buffer.from(value)
      .toString("base64");
  }

  if (Array.isArray(value)) {
    return value.map(item => toJsonSafe(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .map(([key, item]) => [
          key,
          toJsonSafe(item),
        ]),
    );
  }

  return value;
};

const sendObject = (
  response: http.ServerResponse,
  object: FakeS3Object,
  query: URLSearchParams,
): void => {
  const headers: Record<string, string> = {
    "cache-control": "no-store",
    "content-type": query.get("contentType") ??
      object.contentType ??
      "application/octet-stream",
  };
  const disposition = query.get("disposition");

  if (disposition) {
    headers["content-disposition"] = disposition;
  }

  response.writeHead(
    200,
    headers,
  );
  response.end(object.body);
};

const server = http.createServer(async (request, response) => {
  const url = new URL(
    request.url ?? "/",
    `http://127.0.0.1:${PORT}`,
  );
  const method = request.method ?? "GET";

  try {
    if (url.pathname === "/__test__/health") {
      json(
        response,
        200,
        { ok: true },
        WEBSITE_ORIGIN,
      );
      return;
    }

    if (method === "OPTIONS") {
      const origin =
        url.pathname.startsWith("/admin") ||
        url.pathname.startsWith("/__test__/oauth") ?
          ADMIN_ORIGIN :
          WEBSITE_ORIGIN;

      response.writeHead(
        204,
        {
          "access-control-allow-headers":
            "authorization, content-type, x-e2e-session",
          "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
          "access-control-allow-origin": origin,
        },
      );
      response.end();
      return;
    }

    const stack = getStack(request);

    if (url.pathname === "/__test__/reset") {
      stack.environment.reset();
      stack.tokens.clear();
      stack.oauthCodes.clear();

      json(
        response,
        200,
        { ok: true },
        ADMIN_ORIGIN,
      );
      return;
    }

    if (url.pathname === "/__test__/outbox") {
      json(
        response,
        200,
        { emails: toJsonSafe(stack.environment.ses.outbox) },
        ADMIN_ORIGIN,
      );
      return;
    }

    if (url.pathname === "/__test__/inbound-email") {
      const body = JSON.parse((await readBody(request)).toString("utf8")) as {
        key?: string
        raw: string
      };
      const key = body.key ?? `inbound/local-${randomUUID()}`;

      await stack.environment.s3.send(new PutObjectCommand({
        Body: Buffer.from(
          body.raw,
          "utf8",
        ),
        Bucket: INBOUND_BUCKET,
        Key: key,
      }));
      await stack.inboundHandler({
        Records: [
          {
            s3: {
              object: { key: encodeURIComponent(key) },
            },
          },
        ],
      } as unknown as Parameters<typeof stack.inboundHandler>[0]);

      json(
        response,
        200,
        { key },
        ADMIN_ORIGIN,
      );
      return;
    }

    if (url.pathname === "/__test__/s3-presigned") {
      const bucket = url.searchParams.get("bucket") ?? "";
      const key = url.searchParams.get("key") ?? "";
      const object = stack.environment.s3.object(
        bucket,
        key,
      );

      if (!object) {
        json(
          response,
          404,
          { message: "Object not found" },
          ADMIN_ORIGIN,
        );
        return;
      }

      sendObject(
        response,
        object,
        url.searchParams,
      );
      return;
    }

    if (url.pathname === "/__test__/oauth/oauth2/authorize") {
      const redirectUri = url.searchParams.get("redirect_uri") ??
        `${ADMIN_ORIGIN}/`;
      const clientId = url.searchParams.get("client_id") ?? "";
      const codeChallenge = url.searchParams.get("code_challenge") ?? "";
      const codeChallengeMethod =
        url.searchParams.get("code_challenge_method") ?? "";

      if (
        !clientId ||
        !codeChallenge ||
        codeChallengeMethod !== "S256"
      ) {
        json(
          response,
          400,
          { error: "invalid_request" },
          ADMIN_ORIGIN,
        );
        return;
      }

      const code = `code-${randomUUID()}`;

      stack.oauthCodes.set(
        code,
        {
          clientId,
          codeChallenge,
          redirectUri,
        },
      );

      const redirect = new URL(redirectUri);

      redirect.searchParams.set(
        "code",
        code,
      );

      const state = url.searchParams.get("state");

      if (state) {
        redirect.searchParams.set(
          "state",
          state,
        );
      }

      response.writeHead(
        302,
        { location: redirect.href },
      );
      response.end();
      return;
    }

    if (url.pathname === "/__test__/oauth/oauth2/token") {
      const body = new URLSearchParams((await readBody(request)).toString("utf8"));
      const code = body.get("code") ?? "";
      const clientId = body.get("client_id") ?? "";
      const codeVerifier = body.get("code_verifier") ?? "";
      const grantType = body.get("grant_type") ?? "";
      const redirectUri = body.get("redirect_uri") ?? "";
      const record = stack.oauthCodes.get(code);
      const computedChallenge = createHash("sha256")
        .update(codeVerifier)
        .digest("base64url");

      if (
        !record ||
        grantType !== "authorization_code" ||
        clientId !== record.clientId ||
        redirectUri !== record.redirectUri ||
        computedChallenge !== record.codeChallenge
      ) {
        json(
          response,
          400,
          { error: "invalid_grant" },
          ADMIN_ORIGIN,
        );
        return;
      }

      stack.oauthCodes.delete(code);
      const token = `local-token-${randomUUID()}`;

      stack.tokens.add(token);
      json(
        response,
        200,
        {
          access_token: token,
          id_token: token,
          token_type: "Bearer",
        },
        ADMIN_ORIGIN,
      );
      return;
    }

    if (url.pathname === CONTACT_MESSAGES_PATH) {
      const body = await readBody(request);
      const event = {
        body: body.toString("base64"),
        contentType: request.headers["content-type"] ?? "",
        requestId: "local-request",
      };

      try {
        const result = await stack.contactHandler(event);

        json(
          response,
          200,
          result,
          WEBSITE_ORIGIN,
        );
      }
      catch (error) {
        if (
          error instanceof Error &&
          error.message.startsWith("INVALID_INPUT::")
        ) {
          const payload = JSON.parse(
            error.message.slice("INVALID_INPUT::".length),
          ) as unknown;

          json(
            response,
            400,
            payload,
            WEBSITE_ORIGIN,
          );
          return;
        }

        json(
          response,
          500,
          {
            code: "INTERNAL_ERROR",
            message: "Internal error.",
            requestId: "local-request",
          },
          WEBSITE_ORIGIN,
        );
      }

      return;
    }

    if (
      url.pathname === ADMIN_CONFIG_PATH ||
      url.pathname === ADMIN_MESSAGES_PATH ||
      url.pathname.startsWith(`${ADMIN_MESSAGES_PATH}/`)
    ) {
      const authorization = request.headers.authorization ?? "";
      const token = authorization.startsWith("Bearer ") ?
        authorization.slice(7) :
        "";
      const isConfig = url.pathname === ADMIN_CONFIG_PATH;
      const hasClaims = stack.tokens.has(token);

      if (!isConfig && !hasClaims) {
        json(
          response,
          401,
          {
            code: "UNAUTHORIZED",
            message: "Authentication is required.",
          },
          ADMIN_ORIGIN,
        );
        return;
      }

      const body = (await readBody(request)).toString("utf8");
      const event = {
        body: body || undefined,
        isBase64Encoded: false,
        queryStringParameters: Object.fromEntries(url.searchParams),
        rawPath: url.pathname,
        rawQueryString: url.search.slice(1),
        requestContext: {
          ...(hasClaims && {
            authorizer: {
              jwt: {
                claims: { sub: "local-admin" },
              },
            },
          }),
          http: { method },
        },
      } as unknown as Parameters<typeof stack.adminHandler>[0];
      const result = await stack.adminHandler(event);
      const structured = result as {
        body?: string
        headers?: Record<string, string>
        statusCode: number
      };

      const responseHeaders: Record<string, string> = { ...structured.headers };

      if (Object.keys(responseHeaders)
        .every(header =>
          header.toLowerCase() !== "access-control-allow-origin")) {
        responseHeaders["access-control-allow-origin"] = ADMIN_ORIGIN;
      }

      response.writeHead(
        structured.statusCode,
        responseHeaders,
      );
      response.end(structured.body ?? "");
      return;
    }

    json(
      response,
      404,
      { message: "Not found" },
      WEBSITE_ORIGIN,
    );
  }
  catch (error) {
    console.error(
      "Local API server error:",
      error instanceof Error ? error.message : "unknown",
    );
    json(
      response,
      500,
      { message: "Internal error" },
      ADMIN_ORIGIN,
    );
  }
});

server.listen(
  PORT,
  "127.0.0.1",
  () => {
    console.log(`local API server: http://127.0.0.1:${PORT}`);
  },
);
