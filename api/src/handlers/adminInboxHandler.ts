import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { SendEmailCommand, SESv2Client } from "@aws-sdk/client-sesv2";
import {
  DeleteCommand,
  DynamoDBDocument,
  GetCommand,
  PutCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  type APIGatewayProxyEventV2,
  type APIGatewayProxyResultV2,
} from "aws-lambda";
import { randomUUID } from "node:crypto";

import { MAX_REPLY_LENGTH } from "../constants/admin";
import { ADMIN_ERRORS } from "../constants/adminErrors";
import {
  ATTACHMENT_URL_TTL_SECONDS,
  INBOUND_EMAIL_RETENTION_SECONDS,
  MAILBOX_INDEX_NAME,
  MESSAGE_LIST_LIMIT,
  REPLY_SUBJECT_PREFIX,
} from "../constants/inboundEmail";
import { CONTACT_FORM_SOURCE, INBOX_MAILBOX } from "../constants/inbox";
import { ADMIN_CONFIG_PATH } from "../constants/routes";
import {
  CONTACT_MESSAGES_PARTITION_KEY,
  INBOUND_EMAILS_PARTITION_KEY,
  INBOX_MAILBOX_ATTRIBUTE,
} from "../constants/schema";
import { type InboundEmailRecord } from "../definitions/inboundEmail";
import pl from "../emails/i18n/pl.json";

const region =
  process.env.AWS_REGION ??
  (() => {
    throw new Error("AWS_REGION is not set");
  })();
const bucketName =
  process.env.INBOUND_EMAIL_BUCKET_NAME ??
  (() => {
    throw new Error("INBOUND_EMAIL_BUCKET_NAME is not set");
  })();
const tableName =
  process.env.INBOUND_EMAIL_TABLE_NAME ??
  (() => {
    throw new Error("INBOUND_EMAIL_TABLE_NAME is not set");
  })();
const mailDomain =
  process.env.MAIL_DOMAIN ??
  (() => {
    throw new Error("MAIL_DOMAIN is not set");
  })();
const mailFromEmail =
  process.env.MAIL_FROM_EMAIL ??
  (() => {
    throw new Error("MAIL_FROM_EMAIL is not set");
  })();
const mailFromName =
  process.env.MAIL_FROM_NAME ??
  (() => {
    throw new Error("MAIL_FROM_NAME is not set");
  })();
const sesConfigurationSetName =
  process.env.SES_CONFIGURATION_SET_NAME ??
  (() => {
    throw new Error("SES_CONFIGURATION_SET_NAME is not set");
  })();
const cognitoDomain =
  process.env.COGNITO_DOMAIN ??
  (() => {
    throw new Error("COGNITO_DOMAIN is not set");
  })();
const cognitoClientId =
  process.env.COGNITO_CLIENT_ID ??
  (() => {
    throw new Error("COGNITO_CLIENT_ID is not set");
  })();
const adminRedirectUri =
  process.env.ADMIN_REDIRECT_URI ??
  (() => {
    throw new Error("ADMIN_REDIRECT_URI is not set");
  })();
const adminCorsOrigin =
  process.env.ADMIN_CORS_ORIGIN ??
  (() => {
    throw new Error("ADMIN_CORS_ORIGIN is not set");
  })();
const contactMessagesTableName =
  process.env.CONTACT_MESSAGES_TABLE_NAME ??
  (() => {
    throw new Error("CONTACT_MESSAGES_TABLE_NAME is not set");
  })();

const s3Client = new S3Client({ region });
const sesClient = new SESv2Client({ region });
const dynamoDbClient = new DynamoDBClient({ region });
const dynamoDb = DynamoDBDocument.from(dynamoDbClient);

const jsonResponse = (
  statusCode: number,
  body: unknown,
): APIGatewayProxyResultV2 => ({
  body: JSON.stringify(body),
  headers: {
    "Access-Control-Allow-Origin": adminCorsOrigin,
    "Cache-Control": "no-store",
    "Content-Type": "application/json",
    "Vary": "Origin",
  },
  statusCode,
});

const getMessage = async (
  messageId: string,
): Promise<InboundEmailRecord | undefined> => {
  const response = await dynamoDb.send(new GetCommand({
    Key: { [INBOUND_EMAILS_PARTITION_KEY]: messageId },
    TableName: tableName,
  }));

  return response.Item as InboundEmailRecord | undefined;
};

const listMessages = async () => {
  const response = await dynamoDb.send(new QueryCommand({
    ExpressionAttributeValues: { ":mailbox": INBOX_MAILBOX },
    IndexName: MAILBOX_INDEX_NAME,
    KeyConditionExpression: `${INBOX_MAILBOX_ATTRIBUTE} = :mailbox`,
    Limit: MESSAGE_LIST_LIMIT,
    ScanIndexForward: false,
    TableName: tableName,
  }));
  const items = response.Items as InboundEmailRecord[] | undefined;

  return (items ?? []).map(item => ({
    Direction: item.Direction,
    From: item.From,
    MessageId: item.MessageId,
    ReceivedAt: item.ReceivedAt,
    Subject: item.Subject,
  }));
};

interface AdminAttachment {
  filename: string
  id: string
  url: string
}

interface AdminMessageDetail {
  attachments: AdminAttachment[]
  message: InboundEmailRecord
}

const getMessageWithAttachments = async (
  messageId: string,
): Promise<AdminMessageDetail | undefined> => {
  const message = await getMessage(messageId);

  if (!message) {
    return undefined;
  }

  const attachmentBucket = message.Bucket ?? bucketName;
  const attachments: AdminAttachment[] = await Promise.all(
    message.Attachments.map(async attachment => ({
      filename: attachment.filename,
      id: attachment.id,
      url: await getSignedUrl(
        s3Client,
        new GetObjectCommand({
          Bucket: attachmentBucket,
          Key: attachment.s3Key,
        }),
        { expiresIn: ATTACHMENT_URL_TTL_SECONDS },
      ),
    })),
  );

  return {
    attachments,
    message,
  };
};

const extractEmailAddress = (value: string): string => {
  const match = /<([^>]+)>/.exec(value);
  const candidate = (match?.[1] ?? value).trim();

  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(candidate) ?
    candidate :
    "";
};

const encodeHeaderValue = (value: string): string =>
  `=?UTF-8?B?${Buffer.from(value, "utf8")
    .toString("base64")}?=`;

const wrapBase64 = (value: string): string =>
  Buffer.from(value, "utf8")
    .toString("base64")
    .match(/.{1,76}/g)
    ?.join("\r\n") ?? "";

const buildRawReply = (reply: {
  inReplyTo?: string
  subject: string
  text: string
  to: string
}): Buffer => {
  const fromAddress = mailFromEmail;
  const date = new Date()
    .toUTCString();
  const headers = [
    `From: ${encodeHeaderValue(mailFromName)} <${fromAddress}>`,
    `To: ${reply.to}`,
    `Subject: ${encodeHeaderValue(reply.subject)}`,
    `Date: ${date}`,
    `Message-ID: <${randomUUID()}@${mailDomain}>`,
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

const normalizeMessageId = (value: string): string =>
  value.replaceAll(
    /[<>\r\n]/g,
    "",
  )
    .trim();

const replyToMessage = async (
  messageId: string,
  text: string,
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

  const replyText = text.trim();

  if (!replyText || replyText.length > MAX_REPLY_LENGTH) {
    return jsonResponse(
      400,
      ADMIN_ERRORS.replyInvalid,
    );
  }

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
  const normalizedMessageId = normalizeMessageId(message.MessageId);
  const inReplyTo = normalizedMessageId.includes("@") ?
    normalizedMessageId :
    undefined;

  await sesClient.send(new SendEmailCommand({
    ConfigurationSetName: sesConfigurationSetName,
    Content: {
      Raw: {
        Data: buildRawReply({
          inReplyTo,
          subject,
          text: replyText,
          to: recipient,
        }),
      },
    },
    Destination: { ToAddresses: [recipient] },
    FromEmailAddress: `"${mailFromName}" <${mailFromEmail}>`,
  }));

  const sentAt = new Date()
    .toISOString();
  const expiresAt = Math.floor(Date.now() / 1000) +
    INBOUND_EMAIL_RETENTION_SECONDS;

  await dynamoDb.send(new PutCommand({
    Item: {
      Attachments: [],
      Direction: "outbound",
      ExpiresAt: expiresAt,
      From: `"${mailFromName}" <${mailFromEmail}>`,
      Mailbox: INBOX_MAILBOX,
      MessageId: randomUUID(),
      ReceivedAt: sentAt,
      ReplyTo: recipient,
      Subject: subject,
      Text: replyText,
      To: recipient,
    },
    TableName: tableName,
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
  await s3Client.send(new DeleteObjectCommand({
    Bucket: bucket,
    Key: key,
  }));
};

const deleteMessage = async (messageId: string): Promise<void> => {
  const message = await getMessage(messageId);

  if (!message) {
    return;
  }

  const attachmentBucket = message.Bucket ?? bucketName;
  const keys = [
    ...(message.S3Key ? [message.S3Key] : []),
    ...message.Attachments.map(attachment => attachment.s3Key),
  ];

  await Promise.all(keys.map(key => deleteObject(attachmentBucket, key)));

  await dynamoDb.send(new DeleteCommand({
    Key: { MessageId: messageId },
    TableName: tableName,
  }));

  if (message.Source === CONTACT_FORM_SOURCE && message.ContactMessageId) {
    await dynamoDb.send(new DeleteCommand({
      Key: { [CONTACT_MESSAGES_PARTITION_KEY]: message.ContactMessageId },
      TableName: contactMessagesTableName,
    }));
  }
};

export const handler = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const method = event.requestContext.http.method;
  const pathParts = event.rawPath
    .replace(
      /\/+$/,
      "",
    )
    .split("/")
    .filter(Boolean);

  if (method === "GET" && event.rawPath.replace(/\/+$/, "") === ADMIN_CONFIG_PATH) {
    return jsonResponse(
      200,
      {
        clientId: cognitoClientId,
        cognitoDomain,
        maxReplyLength: MAX_REPLY_LENGTH,
        redirectUri: adminRedirectUri,
      },
    );
  }

  if (pathParts[0] !== "admin" || pathParts[1] !== "messages") {
    return jsonResponse(
      404,
      ADMIN_ERRORS.notFound,
    );
  }

  if (method === "GET" && pathParts.length === 2) {
    return jsonResponse(
      200,
      { messages: await listMessages() },
    );
  }

  const messageId = pathParts[2];

  if (!messageId) {
    return jsonResponse(
      400,
      ADMIN_ERRORS.messageIdRequired,
    );
  }

  if (method === "GET" && pathParts.length === 3) {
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

  if (method === "POST" && pathParts.length === 4 && pathParts[3] === "reply") {
    const body = (event.body ?
      JSON.parse(event.isBase64Encoded ?
        Buffer.from(
          event.body,
          "base64",
        )
          .toString("utf8") :
        event.body) :
      {}) as { text?: unknown };
    const text = typeof body.text === "string" ? body.text : "";

    return replyToMessage(
      messageId,
      text,
    );
  }

  if (method === "DELETE" && pathParts.length === 3) {
    await deleteMessage(messageId);

    return jsonResponse(
      200,
      { ok: true },
    );
  }

  return jsonResponse(
    405,
    ADMIN_ERRORS.methodNotAllowed,
  );
};
