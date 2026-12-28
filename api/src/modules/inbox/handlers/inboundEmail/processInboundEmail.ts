import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import { DecryptCommand, type KMSClient } from "@aws-sdk/client-kms";
import {
  GetObjectCommand,
  PutObjectCommand,
  type S3Client,
} from "@aws-sdk/client-s3";
import { type DynamoDBDocument, PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  INBOUND_ATTACHMENTS_PREFIX,
  INBOUND_EMAIL_PREFIX,
  INBOUND_EMAIL_RETENTION_SECONDS,
  INBOUND_EMAILS_PARTITION_KEY,
  INBOUND_EMAILS_TTL_ATTRIBUTE,
  INBOX_MAILBOX,
  MAX_INBOUND_ATTACHMENT_SIZE,
  MAX_INBOUND_ATTACHMENTS,
  MAX_MESSAGE_ID_LENGTH,
} from "@mileszko-landing-page/inbox";
import { type S3Event } from "aws-lambda";
import { htmlToText } from "html-to-text";
import { type ParsedMail, simpleParser } from "mailparser";
import { randomUUID } from "node:crypto";

import {
  type InboundEmailAttachment,
  type InboundEmailAuthVerdict,
  type InboundEmailRecord,
} from "../../../../shared/inboxRecord";
import {
  normalizeAttachmentContentType,
} from "../../utils/attachmentContentType";
import {
  getRecipientAddresses,
  getReplyToAddress,
  sanitizeAttachmentFilename,
  toPlainText,
} from "../../utils/inboundEmail";
import { decryptSesEmail } from "../../utils/sesEmailEncryption";

const INBOUND_EMAIL_SETUP_NOTIFICATION_KEY =
  `${INBOUND_EMAIL_PREFIX}AMAZON_SES_SETUP_NOTIFICATION`;
const MAX_INBOUND_TEXT_LENGTH = 200_000;

const AUTH_MECHANISMS = [
  "dkim",
  "dmarc",
  "spf",
] as const;
const FAILED_VERDICT = "fail";

interface InboundEmailProcessorConfig {
  bucketName: string
  tableName: string
}

interface InboundEmailProcessorDeps {
  config: InboundEmailProcessorConfig
  ddb: Pick<DynamoDBDocument, "send">
  kms: Pick<KMSClient, "send">
  now?: () => Date
  s3: Pick<S3Client, "send">
  uuid?: () => string
}

const getTopHeaderText = (value: unknown): string => {
  if (typeof value === "string") {
    return value.split(/\r?\n/u)[0]?.trim() ?? "";
  }

  if (Array.isArray(value)) {
    const first = value.find((item): item is string =>
      typeof item === "string");

    return first?.split(/\r?\n/u)[0]?.trim() ?? "";
  }

  return "";
};

const extractAuthVerdict = (
  parsed: ParsedMail,
): InboundEmailAuthVerdict => {
  const authenticationResults = getTopHeaderText(
    parsed.headers.get("authentication-results"),
  );
  const verdict: InboundEmailAuthVerdict = {};

  for (const mechanism of AUTH_MECHANISMS) {
    const values = authenticationResults
      .matchAll(new RegExp(String.raw`\b${mechanism}=(\w+)`, "giu"))
      .map(match => match[1].toLowerCase())
      .toArray();

    if (values.length > 0) {
      verdict[mechanism] = values.includes(FAILED_VERDICT) ?
        FAILED_VERDICT :
        values[0];
    }
  }

  const spam = getTopHeaderText(parsed.headers.get("x-ses-spam-verdict"))
    .toLowerCase();
  const virus = getTopHeaderText(parsed.headers.get("x-ses-virus-verdict"))
    .toLowerCase();

  if (spam) {
    verdict.spam = spam;
  }

  if (virus) {
    verdict.virus = virus;
  }

  return verdict;
};

const isQuarantined = (verdict: InboundEmailAuthVerdict): boolean =>
  Object.values(verdict)
    .includes(FAILED_VERDICT);

const normalizeRfcMessageId = (value: string | undefined): string =>
  value?.replaceAll(
    /[<>\r\n]/gu,
    "",
  )
    .trim() ?? "";

const isValidRfcMessageId = (value: string): boolean =>
  value.length > 0 && value.length <= MAX_MESSAGE_ID_LENGTH;

const extractThreadReference = (
  references: ParsedMail["references"],
  inReplyTo: string,
): string => {
  const firstReference = Array.isArray(references) ?
    references[0] :
    references;
  const normalizedReference = normalizeRfcMessageId(firstReference);

  if (isValidRfcMessageId(normalizedReference)) {
    return normalizedReference;
  }

  return isValidRfcMessageId(inReplyTo) ? inReplyTo : "";
};

const createInboundEmailProcessor = (deps: InboundEmailProcessorDeps) => {
  const { config } = deps;
  const now = deps.now ?? (() => new Date());
  const uuid = deps.uuid ?? (() => randomUUID());

  const getRawEmail = async (key: string): Promise<Buffer> => {
    const response = await deps.s3.send(new GetObjectCommand({
      Bucket: config.bucketName,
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
          const result = await deps.kms.send(new DecryptCommand({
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

  const putInboundEmail = async (
    item: InboundEmailRecord,
    baseMessageId: string,
  ): Promise<void> => {
    try {
      await deps.ddb.send(new PutCommand({
        ConditionExpression:
          `attribute_not_exists(${INBOUND_EMAILS_PARTITION_KEY})`,
        Item: item,
        TableName: config.tableName,
      }));
    }
    catch (error) {
      if (!(error instanceof ConditionalCheckFailedException)) {
        throw error;
      }

      await deps.ddb.send(new PutCommand({
        Item: {
          ...item,
          [INBOUND_EMAILS_PARTITION_KEY]: `${baseMessageId}#${uuid()}`,
        },
        TableName: config.tableName,
      }));
    }
  };

  const storeInboundEmail = async (
    rawEmail: Buffer,
    key: string,
  ): Promise<void> => {
    const parsed: ParsedMail = await simpleParser(rawEmail);
    const authVerdict = extractAuthVerdict(parsed);

    if (authVerdict.virus === FAILED_VERDICT) {
      console.warn({
        event: "inbound_email_dropped_virus",
        key,
      });

      return;
    }

    const processedAt = now();
    const receivedAt = processedAt.toISOString();
    const sentAt = parsed.date && parsed.date <= processedAt ?
      parsed.date.toISOString() :
      undefined;
    const recipients = getRecipientAddresses(parsed);
    const rfcMessageId = normalizeRfcMessageId(parsed.messageId);
    const hasValidRfcMessageId = isValidRfcMessageId(rfcMessageId);
    const inReplyTo = normalizeRfcMessageId(parsed.inReplyTo);
    const hasValidInReplyTo = isValidRfcMessageId(inReplyTo);
    const threadId = extractThreadReference(
      parsed.references,
      inReplyTo,
    );
    const storageId = uuid();
    const baseMessageId = hasValidRfcMessageId ?
      rfcMessageId :
      uuid();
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
      if (attachments.length >= MAX_INBOUND_ATTACHMENTS) {
        break;
      }

      const attachmentSize = attachment.content.length;

      if (attachmentSize > MAX_INBOUND_ATTACHMENT_SIZE) {
        continue;
      }

      const filename = sanitizeAttachmentFilename(
        attachment.filename ?? `attachment-${index}`,
      );
      const contentType = normalizeAttachmentContentType(
        attachment.contentType,
      );
      const attachmentKey =
        `${INBOUND_ATTACHMENTS_PREFIX}${storageId}/attachments/${index}-${filename}`;

      await deps.s3.send(new PutObjectCommand({
        Body: attachment.content,
        Bucket: config.bucketName,
        ContentType: contentType,
        Key: attachmentKey,
      }));

      attachments.push({
        contentType,
        filename,
        id: String(index),
        s3Key: attachmentKey,
        size: attachmentSize,
      });
    }

    const item: InboundEmailRecord = {
      Attachments: attachments,
      ...(Object.keys(authVerdict).length > 0 && { AuthVerdict: authVerdict }),
      Direction: "inbound",
      From: parsed.from?.text ?? "",
      [INBOUND_EMAILS_TTL_ATTRIBUTE]: Math.floor(processedAt.getTime() / 1000) +
        INBOUND_EMAIL_RETENTION_SECONDS,
      ...(hasValidInReplyTo && { InReplyTo: inReplyTo }),
      Mailbox: INBOX_MAILBOX,
      MessageId: baseMessageId,
      ...(isQuarantined(authVerdict) && { Quarantined: true }),
      ReceivedAt: receivedAt,
      ReplyTo: getReplyToAddress(parsed),
      ...(hasValidRfcMessageId && { RfcMessageId: rfcMessageId }),
      ...(sentAt && { SentAt: sentAt }),
      S3Key: key,
      Subject: parsed.subject ?? "",
      Text: text.slice(0, MAX_INBOUND_TEXT_LENGTH),
      ...(threadId && { ThreadId: threadId }),
      To: recipients.join(", "),
    };

    await putInboundEmail(
      item,
      baseMessageId,
    );
  };

  return async (event: S3Event): Promise<void> => {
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
};

export {
  createInboundEmailProcessor,
  getTopHeaderText,
  type InboundEmailProcessorConfig,
  type InboundEmailProcessorDeps,
  MAX_INBOUND_TEXT_LENGTH,
};
