import { PutObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import { PublishCommand, type SNSClient } from "@aws-sdk/client-sns";
import { type DynamoDBDocument, PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  buildComputedConfigurationSummary,
  buildConfiguratorTopic,
  CONFIGURATOR_INBOX_FALLBACK,
} from "@mileszko-landing-page/configuration";
import {
  CONTACT_MESSAGES_PARTITION_KEY,
  CONTACT_MESSAGES_TTL_ATTRIBUTE,
  CONTACT_RETENTION_DAYS,
  type ContactMessagePayload,
  ContactMessageRequestSchema,
  type ContactMessageResponse,
  MAX_ATTACHMENT_SIZE,
  MAX_ATTACHMENT_SIZE_MB,
  MAX_ATTACHMENTS,
  MAX_TOTAL_ATTACHMENT_SIZE,
  MAX_TOTAL_ATTACHMENT_SIZE_MB,
} from "@mileszko-landing-page/contact";
import {
  CONTACT_FORM_SOURCE,
  INBOX_MAILBOX,
} from "@mileszko-landing-page/inbox";
import {
  getMultipartBoundary,
  MaxFileSizeExceededError,
  MultipartParseError,
  parseMultipart,
} from "@mjackson/multipart-parser";
import { randomUUID } from "node:crypto";

import { validateAttachment } from "../../utils/fileValidation";
import { parseOrThrow, ValidationError } from "../../utils/validationError";

const CONTACT_ATTACHMENTS_PREFIX = "attachments/";
const CONTACT_RETENTION_SECONDS = CONTACT_RETENTION_DAYS * 24 * 60 * 60;

interface ContactMessageHandlerConfig {
  contactEmail: string
  dynamoDbTableName: string
  inboundEmailTableName: string
  s3BucketName: string
  snsTopicArn: string
  websiteUrl: string
}

interface ContactMessageHandlerDeps {
  config: ContactMessageHandlerConfig
  ddb: Pick<DynamoDBDocument, "send">
  now?: () => Date
  s3: Pick<S3Client, "send">
  sns: Pick<SNSClient, "send">
  uuid?: () => string
}

interface ContactMessageMultipartRequest {
  body: string
  contentType: string
  requestId?: string
}

class InternalError extends Error {
  constructor(message = "Internal error") {
    super(message);
  }
}

const createContactMessageHandler = (deps: ContactMessageHandlerDeps) => {
  const { config } = deps;
  const now = deps.now ?? (() => new Date());
  const uuid = deps.uuid ?? (() => randomUUID());

  type ValidatedAttachment = Awaited<ReturnType<typeof validateAttachment>>;

  const uploadAttachmentToS3 = async (
    attachment: ValidatedAttachment,
    messageId: string,
  ) => {
    const attachmentId = uuid();
    const {
      buffer,
      contentType,
      filename,
    } = attachment;
    const key =
      `${CONTACT_ATTACHMENTS_PREFIX}${messageId}/${attachmentId}-${filename}`;

    await deps.s3.send(new PutObjectCommand({
      Body: buffer,
      Bucket: config.s3BucketName,
      ContentType: contentType,
      Key: key,
      Metadata: {
        attachmentId,
        messageId,
        originalName: encodeURIComponent(filename),
      },
    }));

    return {
      contentType,
      filename,
      key,
      size: buffer.length,
    };
  };

  return async (
    event: ContactMessageMultipartRequest,
  ): Promise<ContactMessageResponse> => {
    try {
      const boundary = getMultipartBoundary(event.contentType);

      if (!boundary) {
        throw new ValidationError(
          "INVALID_MULTIPART",
          "Multipart boundary is missing.",
        );
      }

      const fields: Record<string, string> = {};
      const files: File[] = [];

      try {
        for (const part of parseMultipart(
          Buffer.from(
            event.body,
            "base64",
          ),
          {
            boundary,
            maxFileSize: MAX_ATTACHMENT_SIZE,
          },
        )) {
          if (part.isFile && part.filename) {
            if (files.length >= MAX_ATTACHMENTS) {
              throw new ValidationError(
                "TOO_MANY_ATTACHMENTS",
                `Maximum ${MAX_ATTACHMENTS} files are allowed.`,
                { maxAttachments: MAX_ATTACHMENTS },
              );
            }

            files.push(new File(
              [part.arrayBuffer],
              part.filename,
            ));
          }
          else if (part.name) {
            fields[part.name] = part.text;
          }
        }
      }
      catch (error) {
        if (error instanceof MaxFileSizeExceededError) {
          throw new ValidationError(
            "ATTACHMENT_TOO_LARGE",
            `Attachment exceeds ${MAX_ATTACHMENT_SIZE_MB} MB.`,
            { maxSizeMb: MAX_ATTACHMENT_SIZE_MB },
          );
        }

        if (error instanceof MultipartParseError) {
          throw new ValidationError(
            "INVALID_MULTIPART",
            "Malformed multipart request.",
          );
        }

        throw error;
      }

      const {
        attachments,
        configuration,
        cooperation,
        description,
        email,
        nda,
        referralSource,
        topic,
      } = parseOrThrow(
        ContactMessageRequestSchema,
        {
          attachments: files,
          configuration: fields.configuration,
          cooperation: fields.cooperation,
          description: fields.description,
          email: fields.email,
          nda: fields.nda,
          referralSource: fields.referralSource || undefined,
          topic: fields.topic,
        },
      );

      const totalAttachmentSize = attachments.reduce(
        (total, file) => total + file.size,
        0,
      );

      if (totalAttachmentSize > MAX_TOTAL_ATTACHMENT_SIZE) {
        throw new ValidationError(
          "ATTACHMENT_TOTAL_TOO_LARGE",
          `Attachments must total ${MAX_TOTAL_ATTACHMENT_SIZE_MB} MB or less.`,
          { maxTotalSizeMb: MAX_TOTAL_ATTACHMENT_SIZE_MB },
        );
      }

      const configurationSummary = configuration ?
        buildComputedConfigurationSummary(configuration, config.websiteUrl) :
        undefined;
      const trimmedTopic = topic?.trim() ?? "";
      const resolvedTopic = trimmedTopic === "" ?
        (configurationSummary ?
          buildConfiguratorTopic(configurationSummary) :
          "") :
        trimmedTopic;
      const resolvedDescription = description?.trim() ?? "";
      const inboxText = resolvedDescription === "" ?
        (configurationSummary ? CONFIGURATOR_INBOX_FALLBACK : "") :
        resolvedDescription;

      const sentAt = now();
      const nowIso = sentAt.toISOString();
      const messageId = uuid();

      const validatedAttachments = attachments.length > 0 ?
        await Promise.all(
          attachments.map(file => validateAttachment(file)),
        ) :
        [];
      const uploadedAttachments = validatedAttachments.length > 0 ?
        await Promise.all(
          validatedAttachments.map(attachment => uploadAttachmentToS3(
            attachment,
            messageId,
          )),
        ) :
        [];
      const attachmentsKeys = uploadedAttachments.map(attachment =>
        attachment.key);

      const messageItem = {
        AttachmentsKeys: attachmentsKeys,
        [CONTACT_MESSAGES_PARTITION_KEY]: messageId,
        ...(configurationSummary && { Configuration: configurationSummary }),
        [CONTACT_MESSAGES_TTL_ATTRIBUTE]: Math.floor(sentAt.getTime() / 1000) +
          CONTACT_RETENTION_SECONDS,
        Cooperation: cooperation,
        CreatedAt: nowIso,
        Description: resolvedDescription,
        Email: email,
        Nda: nda,
        ...(referralSource && { ReferralSource: referralSource }),
        Topic: resolvedTopic,
        UpdatedAt: nowIso,
      };

      await deps.ddb.send(new PutCommand({
        Item: messageItem,
        TableName: config.dynamoDbTableName,
      }));

      await deps.ddb.send(new PutCommand({
        Item: {
          Attachments: uploadedAttachments.map((attachment, index) => ({
            contentType: attachment.contentType,
            filename: attachment.filename,
            id: String(index),
            s3Key: attachment.key,
            size: attachment.size,
          })),
          Bucket: config.s3BucketName,
          ContactMessageId: messageId,
          Direction: "inbound",
          ExpiresAt: messageItem[CONTACT_MESSAGES_TTL_ATTRIBUTE],
          From: email,
          Mailbox: INBOX_MAILBOX,
          MessageId: messageId,
          Metadata: {
            ...(configurationSummary && {
              configuration: configurationSummary,
            }),
            cooperation,
            nda,
            ...(referralSource && { referralSource }),
          },
          ReceivedAt: nowIso,
          ReplyTo: email,
          Source: CONTACT_FORM_SOURCE,
          Subject: resolvedTopic,
          Text: inboxText,
          To: config.contactEmail,
        },
        TableName: config.inboundEmailTableName,
      }));

      const snsMessage: ContactMessagePayload = {
        attachmentsKeys,
        configuration,
        cooperation,
        description: resolvedDescription,
        email,
        messageId,
        nda,
        ...(referralSource && { referralSource }),
        topic: resolvedTopic,
      };

      await deps.sns.send(new PublishCommand({
        Message: JSON.stringify(snsMessage),
        TopicArn: config.snsTopicArn,
      }));

      return { messageDelivered: true };
    }
    catch (error) {
      if (error instanceof ValidationError) {
        throw error.withRequestId(event.requestId);
      }

      console.error(
        "Contact message processing failed:",
        error instanceof Error ?
          `${error.name}: ${error.message}` :
          "Unknown error",
      );

      throw new InternalError();
    }
  };
};

export {
  CONTACT_RETENTION_SECONDS,
  type ContactMessageHandlerConfig,
  type ContactMessageHandlerDeps,
  type ContactMessageMultipartRequest,
  createContactMessageHandler,
};
