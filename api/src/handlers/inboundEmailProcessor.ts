import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DecryptCommand, KMSClient } from "@aws-sdk/client-kms";
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { DynamoDBDocument, PutCommand } from "@aws-sdk/lib-dynamodb";
import { type S3Event } from "aws-lambda";
import { htmlToText } from "html-to-text";
import { type ParsedMail, simpleParser } from "mailparser";
import { randomUUID } from "node:crypto";

import {
  INBOUND_ATTACHMENTS_PREFIX,
  INBOUND_EMAIL_PREFIX,
  INBOUND_EMAIL_RETENTION_SECONDS,
  INBOUND_EMAIL_SETUP_NOTIFICATION_KEY,
  MAX_INBOUND_TEXT_LENGTH,
  MAX_MESSAGE_ID_LENGTH,
} from "../constants/inboundEmail";
import { INBOX_MAILBOX } from "../constants/inbox";
import {
  type InboundEmailAttachment,
  type InboundEmailRecord,
} from "../definitions/inboundEmail";
import {
  getRecipientAddresses,
  getReplyToAddress,
  sanitizeAttachmentFilename,
  toPlainText,
} from "../utils/inboundEmail";
import { decryptSesEmail } from "../utils/sesEmailEncryption";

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

const s3Client = new S3Client({ region });
const kmsClient = new KMSClient({ region });
const dynamoDbClient = new DynamoDBClient({ region });
const dynamoDb = DynamoDBDocument.from(dynamoDbClient);

const getRawEmail = async (key: string): Promise<Buffer> => {
  const response = await s3Client.send(new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  }));

  if (!response.Body) {
    throw new Error(`Inbound email object ${key} has no body.`);
  }

  const body = Buffer.from(await response.Body.transformToByteArray());

  return decryptSesEmail(
    body,
    response.Metadata ?? {},
    {
      decryptDataKey: async (ciphertext, encryptionContext) => {
        const result = await kmsClient.send(new DecryptCommand({
          CiphertextBlob: ciphertext,
          EncryptionContext: encryptionContext,
        }));

        if (!result.Plaintext) {
          throw new Error("SES email data key decryption returned no key.");
        }

        return Buffer.from(result.Plaintext);
      },
    },
  );
};

const isFailedVerdict = (value: unknown): boolean => {
  if (typeof value === "string") {
    return value.toUpperCase() === "FAIL";
  }

  if (Array.isArray(value)) {
    return value.some(item => typeof item === "string" &&
      item.toUpperCase() === "FAIL");
  }

  return false;
};

const hasFailedVerdict = (parsed: ParsedMail): boolean => {
  const verdicts = [
    parsed.headers.get("x-ses-spam-verdict"),
    parsed.headers.get("x-ses-virus-verdict"),
  ];

  return verdicts.some(verdict => isFailedVerdict(verdict));
};

const storeInboundEmail = async (
  rawEmail: Buffer,
  key: string,
): Promise<void> => {
  const parsed: ParsedMail = await simpleParser(rawEmail);

  if (hasFailedVerdict(parsed)) {
    return;
  }

  const recipients = getRecipientAddresses(parsed);
  const parsedMessageId = parsed.messageId
    ?.replaceAll(
      /[<>]/g,
      "",
    )
    .trim();
  const messageId = parsedMessageId &&
    parsedMessageId.length > 0 &&
    parsedMessageId.length <= MAX_MESSAGE_ID_LENGTH ?
    parsedMessageId :
    randomUUID();
  const storageId = randomUUID();
  const receivedAt = (parsed.date ?? new Date())
    .toISOString();
  const text = toPlainText(
    parsed.text,
    parsed.html,
    html => htmlToText(
      html,
      { wordwrap: false },
    ),
  );
  const attachments: InboundEmailAttachment[] = [];

  for (const [index, attachment] of parsed.attachments.entries()) {
    const filename = sanitizeAttachmentFilename(
      attachment.filename ?? `attachment-${index}`,
    );
    const attachmentKey =
      `${INBOUND_ATTACHMENTS_PREFIX}${storageId}/attachments/${index}-${filename}`;

    await s3Client.send(new PutObjectCommand({
      Body: attachment.content,
      Bucket: bucketName,
      ContentType: attachment.contentType,
      Key: attachmentKey,
    }));

    attachments.push({
      contentType: attachment.contentType,
      filename,
      id: String(index),
      s3Key: attachmentKey,
      size: attachment.size,
    });
  }

  const item: InboundEmailRecord = {
    Attachments: attachments,
    Direction: "inbound",
    ExpiresAt: Math.floor(Date.now() / 1000) + INBOUND_EMAIL_RETENTION_SECONDS,
    From: parsed.from?.text ?? "",
    Mailbox: INBOX_MAILBOX,
    MessageId: messageId,
    ReceivedAt: receivedAt,
    ReplyTo: getReplyToAddress(parsed),
    S3Key: key,
    Subject: parsed.subject ?? "",
    Text: text.slice(0, MAX_INBOUND_TEXT_LENGTH),
    To: recipients.join(", "),
  };

  await dynamoDb.send(new PutCommand({
    Item: item,
    TableName: tableName,
  }));
};

export const handler = async (event: S3Event): Promise<void> => {
  for (const record of event.Records) {
    const key = decodeURIComponent(record.s3.object.key.replaceAll(
      "+",
      " ",
    ));

    if (
      key === INBOUND_EMAIL_SETUP_NOTIFICATION_KEY ||
      !key.startsWith(INBOUND_EMAIL_PREFIX)
    ) {
      continue;
    }

    const rawEmail = await getRawEmail(key);

    await storeInboundEmail(
      rawEmail,
      key,
    );
  }
};
