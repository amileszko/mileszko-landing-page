import {
  DeleteObjectCommand,
  GetObjectCommand,
  type S3Client,
} from "@aws-sdk/client-s3";
import { SendEmailCommand, type SESv2Client } from "@aws-sdk/client-sesv2";
import {
  DeleteCommand,
  type DynamoDBDocument,
  GetCommand,
  PutCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { CONTACT_MESSAGES_PARTITION_KEY } from "@mileszko-landing-page/contact";
import {
  ADMIN_SEGMENT,
  type adminLoginConfigResponseSchema,
  type adminMessageDetailResponseSchema,
  type adminMessageListResponseSchema,
  adminReplyRequestSchema,
  CONFIG_SEGMENT,
  CONTACT_FORM_SOURCE,
  INBOUND_EMAIL_RETENTION_SECONDS,
  INBOUND_EMAILS_PARTITION_KEY,
  INBOUND_EMAILS_TTL_ATTRIBUTE,
  INBOX_MAILBOX,
  INBOX_MAILBOX_ATTRIBUTE,
  MAILBOX_INDEX_NAME,
  MAX_MESSAGE_ID_LENGTH,
  MAX_REPLY_LENGTH,
  MESSAGE_LIST_LIMIT,
  MESSAGES_SEGMENT,
  RECEIVED_AT_ATTRIBUTE,
  REPLY_SEGMENT,
} from "@mileszko-landing-page/inbox";
import {
  type APIGatewayProxyEventV2,
  type APIGatewayProxyResultV2,
} from "aws-lambda";
import { randomUUID } from "node:crypto";
import { type z } from "zod";

import { sanitizeFilename } from "../../../../shared/filename";
import { type InboundEmailRecord } from "../../../../shared/inboxRecord";
import { ADMIN_ERRORS } from "../../constants/adminErrors";
import pl from "../../constants/copy.pl.json";
import {
  normalizeAttachmentContentType,
} from "../../utils/attachmentContentType";

const REPLY_SUBJECT_PREFIX = "Re: ";

const LIST_DIRECTIONS = new Set([
  "inbound",
  "outbound",
]);

interface AdminAttachment {
  filename: string
  id: string
  url: string
}

type AdminDirection = "inbound" | "outbound";

interface AdminInboxHandlerConfig {
  adminCorsOrigin: string
  adminRedirectUri: string
  bucketName: string
  cognitoClientId: string
  cognitoDomain: string
  contactMessagesTableName: string
  mailDomain: string
  mailFromEmail: string
  mailFromName: string
  sesConfigurationSetName: string
  tableName: string
}

interface AdminInboxHandlerDeps {
  config: AdminInboxHandlerConfig
  ddb: Pick<DynamoDBDocument, "send">
  now?: () => Date
  presign: (command: GetObjectCommand) => Promise<string>
  s3: Pick<S3Client, "send">
  ses: Pick<SESv2Client, "send">
  uuid?: () => string
}

interface ListOptions {
  cursor?: Record<string, unknown>
  direction?: AdminDirection
  limit: number
}

type Route =
  | "config" |
  "list" |
  "message" |
  "notFound" |
  "reply";

const parsePath = (rawPath: string): string[] | undefined => {
  const trimmed = rawPath.replace(
    /\/+$/u,
    "",
  );
  const segments = trimmed === "" ?
    [] :
    trimmed.split("/")
      .slice(1);

  try {
    return segments.map(segment => decodeURIComponent(segment));
  }
  catch {
    return undefined;
  }
};

const classifyRoute = (segments: string[]): Route => {
  if (
    segments.length === 2 &&
    segments[0] === ADMIN_SEGMENT &&
    segments[1] === CONFIG_SEGMENT
  ) {
    return "config";
  }

  if (segments[0] !== ADMIN_SEGMENT || segments[1] !== MESSAGES_SEGMENT) {
    return "notFound";
  }

  if (segments.length === 2) {
    return "list";
  }

  if (segments.length === 3) {
    return "message";
  }

  if (segments.length === 4 && segments[3] === REPLY_SEGMENT) {
    return "reply";
  }

  return "notFound";
};

interface JwtAuthorizerContext {
  jwt?: { claims: Record<string, unknown> }
}

const hasAuthorizerClaims = (event: APIGatewayProxyEventV2): boolean => {
  const requestContext = event.requestContext as {
    authorizer?: JwtAuthorizerContext
  };
  const claims = requestContext.authorizer?.jwt?.claims;

  return Boolean(claims && Object.keys(claims).length > 0);
};

const safeContentType = (contentType: string | undefined): string =>
  normalizeAttachmentContentType(contentType);

const attachmentDisposition = (filename: string): string => {
  const safeFilename = sanitizeFilename(
    filename,
    "attachment",
  );
  const asciiFallback = safeFilename
    .replaceAll(
      /[^ -~]/gu,
      "_",
    )
    .replaceAll(
      /["\\]/g,
      "_",
    );
  const encodedFilename = encodeURIComponent(safeFilename)
    .replaceAll(
      /['()*]/gu,
      character => `%${character.codePointAt(0)
        ?.toString(16)
        .toUpperCase()}`,
    );

  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodedFilename}`;
};

const extractEmailAddress = (value: string): string => {
  const match = /<([^>]+)>/u.exec(value);
  const candidate = (match?.[1] ?? value).trim();

  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(candidate) ?
    candidate :
    "";
};

const encodeHeaderValue = (value: string): string =>
  `=?UTF-8?B?${Buffer.from(value, "utf8")
    .toString("base64")}?=`;

const wrapBase64 = (value: string): string =>
  Buffer.from(value, "utf8")
    .toString("base64")
    .match(/.{1,76}/gu)
    ?.join("\r\n") ?? "";

const normalizeMessageId = (value: string): string =>
  value.replaceAll(
    /[<>\r\n]/gu,
    "",
  )
    .trim();

const readReplyBody = (
  event: APIGatewayProxyEventV2,
): undefined | { body: unknown } => {
  const rawBody = event.isBase64Encoded ?
    Buffer.from(
      event.body ?? "",
      "base64",
    )
      .toString("utf8") :
    (event.body ?? "");

  try {
    const parsed = JSON.parse(rawBody || "{}") as unknown;

    return typeof parsed === "object" && !parsed ? undefined : { body: parsed };
  }
  catch {
    return undefined;
  }
};

const parseListOptions = (
  event: APIGatewayProxyEventV2,
): ListOptions | undefined => {
  const parameters = event.queryStringParameters ?? {};
  const rawLimit = parameters.limit;

  if (rawLimit === undefined) {
    return parseDirectionAndCursor(
      parameters,
      MESSAGE_LIST_LIMIT,
    );
  }

  if (!/^\d+$/u.test(rawLimit)) {
    return undefined;
  }

  const limit = Number.parseInt(
    rawLimit,
    10,
  );

  return limit < 1 || limit > MESSAGE_LIST_LIMIT ?
    undefined :
    parseDirectionAndCursor(
      parameters,
      limit,
    );
};

const parseDirectionAndCursor = (
  parameters: Record<string, string | undefined>,
  limit: number,
): ListOptions | undefined => {
  const direction = parameters.direction;

  if (direction !== undefined && !LIST_DIRECTIONS.has(direction)) {
    return undefined;
  }

  const cursor = parameters.cursor;
  let decodedCursor: Record<string, unknown> | undefined;

  if (cursor !== undefined) {
    try {
      const parsed = JSON.parse(Buffer.from(
        cursor,
        "base64url",
      )
        .toString("utf8")) as Record<string, unknown>;
      const allowedKeys = new Set([
        INBOUND_EMAILS_PARTITION_KEY,
        INBOX_MAILBOX_ATTRIBUTE,
        RECEIVED_AT_ATTRIBUTE,
      ]);

      if (
        Object.keys(parsed)
          .some(key => !allowedKeys.has(key)) ||
          parsed[INBOX_MAILBOX_ATTRIBUTE] !== INBOX_MAILBOX ||
          typeof parsed[RECEIVED_AT_ATTRIBUTE] !== "string" ||
          typeof parsed[INBOUND_EMAILS_PARTITION_KEY] !== "string" ||
          parsed[INBOUND_EMAILS_PARTITION_KEY].length === 0 ||
          parsed[INBOUND_EMAILS_PARTITION_KEY].length > MAX_MESSAGE_ID_LENGTH
      ) {
        return undefined;
      }

      decodedCursor = {
        [INBOUND_EMAILS_PARTITION_KEY]:
          parsed[INBOUND_EMAILS_PARTITION_KEY],
        [INBOX_MAILBOX_ATTRIBUTE]: parsed[INBOX_MAILBOX_ATTRIBUTE],
        [RECEIVED_AT_ATTRIBUTE]: parsed[RECEIVED_AT_ATTRIBUTE],
      };
    }
    catch {
      return undefined;
    }
  }

  return {
    ...(decodedCursor && { cursor: decodedCursor }),
    ...(direction && { direction: direction as AdminDirection }),
    limit,
  };
};

const createAdminInboxHandler = (deps: AdminInboxHandlerDeps) => {
  type AdminMessageDetail = z.input<typeof adminMessageDetailResponseSchema>;
  type ListResult = z.input<typeof adminMessageListResponseSchema>;

  const { config } = deps;
  const now = deps.now ?? (() => new Date());
  const uuid = deps.uuid ?? (() => randomUUID());

  const jsonResponse = (
    statusCode: number,
    body: unknown,
    headers: Record<string, string> = {},
  ): APIGatewayProxyResultV2 => ({
    body: JSON.stringify(body),
    headers: {
      "Access-Control-Allow-Origin": config.adminCorsOrigin,
      "Cache-Control": "no-store",
      "Content-Type": "application/json",
      "Vary": "Origin",
      ...headers,
    },
    statusCode,
  });

  const optionsResponse = (allow: string): APIGatewayProxyResultV2 => ({
    body: "",
    headers: {
      "Access-Control-Allow-Headers": "authorization, content-type",
      "Access-Control-Allow-Methods": allow,
      "Access-Control-Allow-Origin": config.adminCorsOrigin,
      "Cache-Control": "no-store",
      "Vary": "Origin",
    },
    statusCode: 204,
  });

  const getMessage = async (
    messageId: string,
  ): Promise<InboundEmailRecord | undefined> => {
    const response = await deps.ddb.send(new GetCommand({
      Key: { [INBOUND_EMAILS_PARTITION_KEY]: messageId },
      TableName: config.tableName,
    }));

    return response.Item as InboundEmailRecord | undefined;
  };

  const listMessages = async (
    options: ListOptions,
  ): Promise<ListResult> => {
    const messages: ListResult["messages"] = [];
    let cursor = options.cursor;

    while (messages.length < options.limit) {
      const response = await deps.ddb.send(new QueryCommand({
        ...(cursor && { ExclusiveStartKey: cursor }),
        ExpressionAttributeValues: { ":mailbox": INBOX_MAILBOX },
        IndexName: MAILBOX_INDEX_NAME,
        KeyConditionExpression: `${INBOX_MAILBOX_ATTRIBUTE} = :mailbox`,
        Limit: options.limit,
        ScanIndexForward: false,
        TableName: config.tableName,
      }));
      const items = (response.Items as InboundEmailRecord[] | undefined) ?? [];

      for (const [index, item] of items.entries()) {
        if (options.direction && item.Direction !== options.direction) {
          continue;
        }

        messages.push({
          ...(item.AuthVerdict && { AuthVerdict: item.AuthVerdict }),
          Direction: item.Direction,
          From: item.From,
          ...(item.InReplyTo && { InReplyTo: item.InReplyTo }),
          MessageId: item.MessageId,
          ...(item.Quarantined && { Quarantined: true }),
          ReceivedAt: item.ReceivedAt,
          ...(item.Source && { Source: item.Source }),
          Subject: item.Subject,
          ...(item.ThreadId && { ThreadId: item.ThreadId }),
          ...(item.To && { To: item.To }),
        });

        if (messages.length === options.limit) {
          const hasMore = index < items.length - 1 ||
            Boolean(response.LastEvaluatedKey);

          return {
            messages,
            ...(hasMore && {
              nextCursor: Buffer.from(JSON.stringify({
                [INBOUND_EMAILS_PARTITION_KEY]: item.MessageId,
                [INBOX_MAILBOX_ATTRIBUTE]: item.Mailbox,
                [RECEIVED_AT_ATTRIBUTE]: item.ReceivedAt,
              }))
                .toString("base64url"),
            }),
          };
        }
      }

      const lastEvaluatedKey = response.LastEvaluatedKey;

      if (!lastEvaluatedKey) {
        break;
      }

      cursor = lastEvaluatedKey as Record<string, unknown>;
    }

    return { messages };
  };

  const getMessageWithAttachments = async (
    messageId: string,
  ): Promise<AdminMessageDetail | undefined> => {
    const message = await getMessage(messageId);

    if (!message) {
      return undefined;
    }

    const attachmentBucket = message.Bucket ?? config.bucketName;
    const attachments: AdminAttachment[] = message.Quarantined === true ?
      message.Attachments.map(attachment => ({
        filename: attachment.filename,
        id: attachment.id,
        url: "",
      })) :
      await Promise.all(
        message.Attachments.map(async attachment => ({
          filename: attachment.filename,
          id: attachment.id,
          url: await deps.presign(new GetObjectCommand({
            Bucket: attachmentBucket,
            Key: attachment.s3Key,
            ResponseContentDisposition: attachmentDisposition(
              attachment.filename,
            ),
            ResponseContentType: safeContentType(attachment.contentType),
          })),
        })),
      );

    return {
      attachments,
      message,
    };
  };

  const buildRawReply = (reply: {
    inReplyTo?: string
    outboundId: string
    subject: string
    text: string
    to: string
  }): Buffer => {
    const headers = [
      `From: ${encodeHeaderValue(config.mailFromName)} <${config.mailFromEmail}>`,
      `To: ${reply.to}`,
      `Subject: ${encodeHeaderValue(reply.subject)}`,
      `Date: ${now()
        .toUTCString()}`,
      `Message-ID: <${reply.outboundId}@${config.mailDomain}>`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
    ];

    if (reply.inReplyTo) {
      headers.push(
        `In-Reply-To: <${reply.inReplyTo}>`,
        `References: <${reply.inReplyTo}>`,
      );
    }

    return Buffer.from(
      `${headers.join("\r\n")}\r\n\r\n${wrapBase64(reply.text)}\r\n`,
      "utf8",
    );
  };

  const replyToMessage = async (
    messageId: string,
    body: unknown,
  ): Promise<APIGatewayProxyResultV2> => {
    const message = await getMessage(messageId);

    if (!message) {
      return jsonResponse(
        404,
        ADMIN_ERRORS.messageNotFound,
      );
    }

    if (message.Direction !== "inbound") {
      return jsonResponse(
        400,
        ADMIN_ERRORS.onlyInbound,
      );
    }

    const reply = adminReplyRequestSchema.safeParse(body);

    if (!reply.success) {
      return jsonResponse(
        400,
        ADMIN_ERRORS.replyInvalid,
      );
    }

    const replyText = reply.data.text;

    const recipient = extractEmailAddress(message.ReplyTo || message.From);

    if (!recipient) {
      return jsonResponse(
        400,
        ADMIN_ERRORS.noReplyAddress,
      );
    }

    const baseSubject = message.Subject || pl.reply.subjectFallback;
    const subject = baseSubject.startsWith(REPLY_SUBJECT_PREFIX) ?
      baseSubject :
      `${REPLY_SUBJECT_PREFIX}${baseSubject}`;
    const normalizedMessageId = normalizeMessageId(
      message.RfcMessageId ?? message.MessageId,
    );
    const inReplyTo = normalizedMessageId.includes("@") ?
      normalizedMessageId :
      undefined;
    const outboundId = uuid();

    await deps.ses.send(new SendEmailCommand({
      ConfigurationSetName: config.sesConfigurationSetName,
      Content: {
        Raw: {
          Data: buildRawReply({
            inReplyTo,
            outboundId,
            subject,
            text: replyText,
            to: recipient,
          }),
        },
      },
      Destination: { ToAddresses: [recipient] },
      FromEmailAddress: `"${config.mailFromName}" <${config.mailFromEmail}>`,
    }));

    const sentAt = now();
    const expiresAt = Math.floor(sentAt.getTime() / 1000) +
      INBOUND_EMAIL_RETENTION_SECONDS;

    await deps.ddb.send(new PutCommand({
      Item: {
        Attachments: [],
        Direction: "outbound",
        From: `"${config.mailFromName}" <${config.mailFromEmail}>`,
        [INBOUND_EMAILS_PARTITION_KEY]: outboundId,
        [INBOUND_EMAILS_TTL_ATTRIBUTE]: expiresAt,
        [INBOX_MAILBOX_ATTRIBUTE]: INBOX_MAILBOX,
        InReplyTo: message.MessageId,
        [RECEIVED_AT_ATTRIBUTE]: sentAt.toISOString(),
        ReplyTo: recipient,
        Subject: subject,
        Text: replyText,
        ThreadId: message.ThreadId ?? message.MessageId,
        To: recipient,
      },
      TableName: config.tableName,
    }));

    return jsonResponse(
      200,
      { ok: true },
    );
  };

  const deleteObject = async (
    bucket: string,
    key: string,
  ): Promise<void> => {
    await deps.s3.send(new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    }));
  };

  const deleteMessage = async (messageId: string): Promise<boolean> => {
    const message = await getMessage(messageId);

    if (!message) {
      return false;
    }

    const attachmentBucket = message.Bucket ?? config.bucketName;
    const keys = [
      ...(message.S3Key ? [message.S3Key] : []),
      ...message.Attachments.map(attachment => attachment.s3Key),
    ];

    await Promise.all(keys.map(key => deleteObject(attachmentBucket, key)));

    await deps.ddb.send(new DeleteCommand({
      Key: { [INBOUND_EMAILS_PARTITION_KEY]: messageId },
      TableName: config.tableName,
    }));

    if (message.Source === CONTACT_FORM_SOURCE && message.ContactMessageId) {
      await deps.ddb.send(new DeleteCommand({
        Key: { [CONTACT_MESSAGES_PARTITION_KEY]: message.ContactMessageId },
        TableName: config.contactMessagesTableName,
      }));
    }

    return true;
  };

  const handle = async (
    event: APIGatewayProxyEventV2,
  ): Promise<APIGatewayProxyResultV2> => {
    const segments = parsePath(event.rawPath);

    if (!segments) {
      return jsonResponse(
        400,
        ADMIN_ERRORS.messageIdInvalid,
      );
    }

    const route = classifyRoute(segments);
    const method = event.requestContext.http.method;

    if (route === "notFound") {
      return jsonResponse(
        404,
        ADMIN_ERRORS.notFound,
      );
    }

    const allow = route === "list" || route === "config" ?
      "GET, OPTIONS" :
      (route === "message" ?
        "GET, DELETE, OPTIONS" :
        "POST, OPTIONS");

    if (method === "OPTIONS") {
      return optionsResponse(allow);
    }

    if (route !== "config" && !hasAuthorizerClaims(event)) {
      return jsonResponse(
        401,
        ADMIN_ERRORS.unauthorized,
      );
    }

    if (route === "config") {
      if (method !== "GET") {
        return jsonResponse(
          405,
          ADMIN_ERRORS.methodNotAllowed,
          { Allow: allow },
        );
      }

      return jsonResponse(
        200,
        {
          clientId: config.cognitoClientId,
          cognitoDomain: config.cognitoDomain,
          maxReplyLength: MAX_REPLY_LENGTH,
          redirectUri: config.adminRedirectUri,
        } satisfies z.input<typeof adminLoginConfigResponseSchema>,
      );
    }

    if (route === "list") {
      if (method !== "GET") {
        return jsonResponse(
          405,
          ADMIN_ERRORS.methodNotAllowed,
          { Allow: allow },
        );
      }

      const options = parseListOptions(event);

      return options ?
        jsonResponse(
          200,
          await listMessages(options),
        ) :
        jsonResponse(
          400,
          ADMIN_ERRORS.invalidQuery,
        );
    }

    const messageId = segments[2];

    if (!messageId) {
      return jsonResponse(
        400,
        ADMIN_ERRORS.messageIdRequired,
      );
    }

    if (messageId.length > MAX_MESSAGE_ID_LENGTH) {
      return jsonResponse(
        400,
        ADMIN_ERRORS.messageIdInvalid,
      );
    }

    if (route === "message") {
      if (method === "GET") {
        const result = await getMessageWithAttachments(messageId);

        return result ?
          jsonResponse(
            200,
            result,
          ) :
          jsonResponse(
            404,
            ADMIN_ERRORS.messageNotFound,
          );
      }

      if (method === "DELETE") {
        const deleted = await deleteMessage(messageId);

        return deleted ?
          jsonResponse(
            200,
            { ok: true },
          ) :
          jsonResponse(
            404,
            ADMIN_ERRORS.messageNotFound,
          );
      }

      return jsonResponse(
        405,
        ADMIN_ERRORS.methodNotAllowed,
        { Allow: allow },
      );
    }

    if (method !== "POST") {
      return jsonResponse(
        405,
        ADMIN_ERRORS.methodNotAllowed,
        { Allow: allow },
      );
    }

    const replyBody = readReplyBody(event);

    return replyBody ?
      replyToMessage(
        messageId,
        replyBody.body,
      ) :
      jsonResponse(
        400,
        ADMIN_ERRORS.invalidJson,
      );
  };

  return async (
    event: APIGatewayProxyEventV2,
  ): Promise<APIGatewayProxyResultV2> => {
    try {
      return await handle(event);
    }
    catch (error) {
      console.error(
        "Admin inbox request failed:",
        error instanceof Error ?
          `${error.name}: ${error.message}` :
          "Unknown error",
      );

      return jsonResponse(
        500,
        ADMIN_ERRORS.internalError,
      );
    }
  };
};

export {
  type AdminDirection,
  type AdminInboxHandlerConfig,
  type AdminInboxHandlerDeps,
  createAdminInboxHandler,
};
