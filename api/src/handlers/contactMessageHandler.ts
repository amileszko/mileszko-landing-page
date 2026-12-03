import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { PublishCommand, SNSClient } from "@aws-sdk/client-sns";
import { DynamoDBDocument, PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  getMultipartBoundary,
  MaxFileSizeExceededError,
  MultipartParseError,
  parseMultipart,
} from "@mjackson/multipart-parser";
import { randomUUID } from "node:crypto";

import {
  buildComputedConfigurationSummary,
  buildConfiguratorTopic,
  CONFIGURATOR_INBOX_FALLBACK,
} from "../configurator";
import {
  CONTACT_ATTACHMENTS_PREFIX,
  CONTACT_RETENTION_SECONDS,
  MAX_ATTACHMENT_SIZE,
  MAX_ATTACHMENT_SIZE_MB,
  MAX_ATTACHMENTS,
} from "../constants/contact";
import { CONTACT_FORM_SOURCE, INBOX_MAILBOX } from "../constants/inbox";
import {
  CONTACT_MESSAGES_PARTITION_KEY,
  TTL_ATTRIBUTE,
} from "../constants/schema";
import {
  type ContactMessagePayload,
  ContactMessageRequestSchema,
  type ContactMessageResponse,
} from "../definitions/contactMessage";
import { sanitizeFilename, validateAttachment } from "../utils/fileValidation";
import { parseOrThrow, ValidationError } from "../utils/validationError";

const region =
  process.env.AWS_REGION ??
  (() => {
    throw new Error("AWS_REGION is not set");
  })();
const dynamoDbTableName =
  process.env.DYNAMODB_TABLE_NAME ??
  (() => {
    throw new Error("DYNAMODB_TABLE_NAME is not set");
  })();
const snsTopicArn =
  process.env.SNS_TOPIC_ARN ??
  (() => {
    throw new Error("SNS_TOPIC_ARN is not set");
  })();
const s3BucketName =
  process.env.S3_BUCKET_NAME ??
  (() => {
    throw new Error("S3_BUCKET_NAME is not set");
  })();
const inboundEmailTableName =
  process.env.INBOUND_EMAIL_TABLE_NAME ??
  (() => {
    throw new Error("INBOUND_EMAIL_TABLE_NAME is not set");
  })();
const contactEmail =
  process.env.CONTACT_EMAIL ??
  (() => {
    throw new Error("CONTACT_EMAIL is not set");
  })();
const websiteUrl =
  process.env.WEBSITE_URL ??
  (() => {
    throw new Error("WEBSITE_URL is not set");
  })();

const ddbClient = new DynamoDBClient({ region });
const ddbDocClient = DynamoDBDocument.from(ddbClient);
const snsClient = new SNSClient({ region });
const s3Client = new S3Client({ region });

const uploadAttachmentToS3 = async (
  file: File,
  messageId: string,
): Promise<string> => {
  const attachmentId = randomUUID();
  const {
    buffer,
    contentType,
    filename,
  } = await validateAttachment(file);
  const key =
    `${CONTACT_ATTACHMENTS_PREFIX}${messageId}/${attachmentId}-${filename}`;

  const putObjectParams = {
    Body: buffer,
    Bucket: s3BucketName,
    ContentType: contentType,
    Key: key,
    Metadata: {
      attachmentId,
      messageId,
      originalName: filename,
    },
  };

  await s3Client.send(new PutObjectCommand(putObjectParams));

  return key;
};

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

const handler = async (event: ContactMessageMultipartRequest):
  Promise<ContactMessageResponse> => {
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
        topic: fields.topic,
      },
    );

    const configurationSummary = configuration ?
      buildComputedConfigurationSummary(configuration, websiteUrl) :
      undefined;
    const trimmedTopic = topic?.trim() ?? "";
    const resolvedTopic = trimmedTopic === "" ?
      (configurationSummary ? buildConfiguratorTopic(configurationSummary) : "") :
      trimmedTopic;
    const resolvedDescription = description?.trim() ?? "";
    const inboxText = resolvedDescription === "" ?
      (configurationSummary ? CONFIGURATOR_INBOX_FALLBACK : "") :
      resolvedDescription;

    const now = new Date()
      .toISOString();
    const messageId = randomUUID();

    const attachmentsKeys = attachments.length > 0 ?
      await Promise.all(
        attachments.map(file => uploadAttachmentToS3(
          file,
          messageId,
        )),
      ) :
      [];

    const messageItem = {
      AttachmentsKeys: attachmentsKeys,
      [CONTACT_MESSAGES_PARTITION_KEY]: messageId,
      ...(configurationSummary && { Configuration: configurationSummary }),
      Cooperation: cooperation,
      CreatedAt: now,
      Description: resolvedDescription,
      Email: email,
      Nda: nda,
      Topic: resolvedTopic,
      [TTL_ATTRIBUTE]: Math.floor(Date.now() / 1000) +
        CONTACT_RETENTION_SECONDS,
      UpdatedAt: now,
    };

    const putCommandParams = {
      Item: messageItem,
      TableName: dynamoDbTableName,
    };

    await ddbDocClient.send(new PutCommand(putCommandParams));

    await ddbDocClient.send(new PutCommand({
      Item: {
        Attachments: attachmentsKeys.map((s3Key, index) => ({
          contentType: attachments[index].type || "application/octet-stream",
          filename: sanitizeFilename(attachments[index].name),
          id: String(index),
          s3Key,
          size: attachments[index].size,
        })),
        Bucket: s3BucketName,
        ContactMessageId: messageId,
        Direction: "inbound",
        ExpiresAt: messageItem[TTL_ATTRIBUTE],
        From: email,
        Mailbox: INBOX_MAILBOX,
        MessageId: messageId,
        Metadata: {
          ...(configurationSummary && { configuration: configurationSummary }),
          cooperation,
          nda,
        },
        ReceivedAt: now,
        ReplyTo: email,
        Source: CONTACT_FORM_SOURCE,
        Subject: resolvedTopic,
        Text: inboxText,
        To: contactEmail,
      },
      TableName: inboundEmailTableName,
    }));

    const snsMessage: ContactMessagePayload = {
      attachmentsKeys,
      configuration,
      cooperation,
      description: resolvedDescription,
      email,
      messageId,
      nda,
      topic: resolvedTopic,
    };

    const snsMessageParams = {
      Message: JSON.stringify(snsMessage),
      TopicArn: snsTopicArn,
    };

    await snsClient.send(new PublishCommand(snsMessageParams));

    return { messageDelivered: true };
  }
  catch (error) {
    if (error instanceof ValidationError) {
      throw error.withRequestId(event.requestId);
    }

    console.error(
      "Contact message processing failed:",
      error instanceof Error ? error.name : "Unknown error",
    );

    throw new InternalError();
  }
};

export { handler };
