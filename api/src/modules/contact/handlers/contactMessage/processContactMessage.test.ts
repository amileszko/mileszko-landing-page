import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { type S3Client } from "@aws-sdk/client-s3";
import { type SNSClient } from "@aws-sdk/client-sns";
import { type DynamoDBDocument } from "@aws-sdk/lib-dynamodb";
import {
  buildComputedConfigurationSummary,
  buildConfiguratorTopic,
  CONFIGURATOR_INBOX_FALLBACK,
  DEFAULT_CONFIGURATOR_STATES,
} from "@mileszko-landing-page/configuration";
import {
  CONTACT_MESSAGES_PARTITION_KEY,
  type ContactMessagePayload,
  MAX_ATTACHMENT_SIZE,
  MAX_ATTACHMENTS,
  MAX_TOTAL_ATTACHMENT_SIZE_MB,
} from "@mileszko-landing-page/contact";
import { Readable } from "node:stream";
import { describe, expect, it, vi } from "vitest";

import {
  createTestAwsEnvironment,
  type DynamoDbItem,
} from "../../../../../../tests/helpers/awsFakes";
import { createDynamoDbDocument } from "../../../../shared/dynamoDb";
import {
  CONTACT_RETENTION_SECONDS,
  type ContactMessageHandlerDeps,
  type ContactMessageMultipartRequest,
  createContactMessageHandler,
} from "./processContactMessage";

const CONTACT_TABLE = "ContactMessages";
const INBOUND_TABLE = "InboundEmails";
const BUCKET = "contact-attachments";
const TOPIC_ARN = "arn:aws:sns:eu-central-1:123456789012:contact";
const CONTACT_EMAIL = "kontakt@b2b.mileszko.pl";
const WEBSITE_URL = "https://mileszko.pl";
const REQUEST_ID = "request-1";
const FIXED_NOW = new Date("2026-01-02T03:04:05.000Z");

interface TestFile {
  bytes: Buffer
  name: string
  type?: string
}

const pdfBytes = Buffer.from("%PDF-1.4\nfake pdf body\n%%EOF\n");
const pngBytes = Buffer.concat([
  Buffer.from("89504e470d0a1a0a", "hex"),
  Buffer.alloc(16, 1),
]);

const createEnvironment = () => createTestAwsEnvironment({
  buckets: [BUCKET],
  tables: {
    [CONTACT_TABLE]: { partitionKey: CONTACT_MESSAGES_PARTITION_KEY },
    [INBOUND_TABLE]: { partitionKey: "MessageId" },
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

const buildEvent = async (
  fields: Record<string, string> = {},
  files: TestFile[] = [],
): Promise<ContactMessageMultipartRequest> => {
  const form = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    form.append(
      key,
      value,
    );
  }

  for (const file of files) {
    const bytes = new Uint8Array(file.bytes.length);

    bytes.set(file.bytes);

    form.append(
      "attachments",
      new File(
        [bytes],
        file.name,
        { type: file.type ?? "application/octet-stream" },
      ),
    );
  }

  const request = new Request(
    "http://localhost/contact/messages",
    {
      body: form,
      method: "POST",
    },
  );

  return {
    body: Buffer.from(await request.arrayBuffer())
      .toString("base64"),
    contentType: request.headers.get("content-type") ?? "",
    requestId: REQUEST_ID,
  };
};

const validFields = {
  cooperation: "MVP_APP",
  description: "Potrzebuję aplikacji webowej dla klientów B2B.",
  email: "client@example.com",
  topic: "Nowa aplikacja",
};

interface CreateDepsOptions {
  overrides?: Partial<ContactMessageHandlerDeps>
  uuidValues?: string[]
}

const createDeps = (
  environment: ReturnType<typeof createEnvironment>,
  {
    overrides = {},
    uuidValues = ["message-1"],
  }: CreateDepsOptions = {},
): ContactMessageHandlerDeps => ({
  config: {
    contactEmail: CONTACT_EMAIL,
    dynamoDbTableName: CONTACT_TABLE,
    inboundEmailTableName: INBOUND_TABLE,
    s3BucketName: BUCKET,
    snsTopicArn: TOPIC_ARN,
    websiteUrl: WEBSITE_URL,
  },
  ddb: environment.clients.ddb,
  now: () => FIXED_NOW,
  s3: environment.clients.s3,
  sns: environment.clients.sns,
  uuid: createSequence(uuidValues),
  ...overrides,
});

const contactItems = (
  environment: ReturnType<typeof createEnvironment>,
): DynamoDbItem[] => environment.ddb.items(CONTACT_TABLE);

const inboundItems = (
  environment: ReturnType<typeof createEnvironment>,
): DynamoDbItem[] => environment.ddb.items(INBOUND_TABLE);

describe(
  "processContactMessage",
  () => {
    it(
      "delivers a message without attachments and publishes it to SNS",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const event = await buildEvent(validFields);

        await expect(handler(event))
          .resolves
          .toEqual({ messageDelivered: true });

        const contactItem = contactItems(environment)[0];

        expect(contactItem)
          .toMatchObject({
            AttachmentsKeys: [],
            Cooperation: "MVP_APP",
            CreatedAt: FIXED_NOW.toISOString(),
            Description: validFields.description,
            Email: validFields.email,
            Id: "message-1",
            Topic: validFields.topic,
            UpdatedAt: FIXED_NOW.toISOString(),
          });
        expect(contactItem.ExpiresAt)
          .toBe(Math.floor(FIXED_NOW.getTime() / 1000) +
            CONTACT_RETENTION_SECONDS);

        const inboundItem = inboundItems(environment)[0];

        expect(inboundItem)
          .toMatchObject({
            Attachments: [],
            Bucket: BUCKET,
            ContactMessageId: "message-1",
            Direction: "inbound",
            From: validFields.email,
            Mailbox: "inbox",
            MessageId: "message-1",
            Source: "contact-form",
            Subject: validFields.topic,
            Text: validFields.description,
            To: CONTACT_EMAIL,
          });

        expect(environment.s3.keys(BUCKET))
          .toEqual([]);
        expect(environment.sns.published)
          .toHaveLength(1);
        expect(environment.sns.published[0].TopicArn)
          .toBe(TOPIC_ARN);

        const published = JSON.parse(
          environment.sns.published[0].Message,
        ) as ContactMessagePayload;

        expect(published)
          .toEqual({
            attachmentsKeys: [],
            cooperation: "MVP_APP",
            description: validFields.description,
            email: validFields.email,
            messageId: "message-1",
            topic: validFields.topic,
          });
      },
    );

    it(
      "persists an optional referral source and publishes it to SNS",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const event = await buildEvent({
          ...validFields,
          referralSource: "AI_ASSISTANT",
        });

        await expect(handler(event))
          .resolves
          .toEqual({ messageDelivered: true });

        expect(contactItems(environment)[0].ReferralSource)
          .toBe("AI_ASSISTANT");
        expect(
          (inboundItems(environment)[0].Metadata as Record<string, unknown>)
            .referralSource,
        )
          .toBe("AI_ASSISTANT");

        const published = JSON.parse(
          environment.sns.published[0].Message,
        ) as ContactMessagePayload;

        expect(published.referralSource)
          .toBe("AI_ASSISTANT");
      },
    );

    it(
      "ignores an empty referral source and rejects an unknown one",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const blankEvent = await buildEvent({
          ...validFields,
          referralSource: "",
        });

        await expect(handler(blankEvent))
          .resolves
          .toEqual({ messageDelivered: true });
        expect(contactItems(environment)[0].ReferralSource)
          .toBeUndefined();
        expect(
          (inboundItems(environment)[0].Metadata as Record<string, unknown>)
            .referralSource,
        )
          .toBeUndefined();

        const invalidEvent = await buildEvent({
          ...validFields,
          referralSource: "UNKNOWN_SOURCE",
        });

        await expect(handler(invalidEvent))
          .rejects
          .toMatchObject({ code: "INVALID_REFERRAL_SOURCE" });
      },
    );

    it(
      "recomputes the configurator summary server-side and uses fallback copy",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const configuration = DEFAULT_CONFIGURATOR_STATES.mvp;
        const summary = buildComputedConfigurationSummary(
          configuration,
          WEBSITE_URL,
        );
        const expectedTopic = buildConfiguratorTopic(summary);
        const event = await buildEvent({
          configuration: JSON.stringify(configuration),
          cooperation: "MVP_APP",
          email: validFields.email,
        });

        await handler(event);

        const contactItem = contactItems(environment)[0];

        expect(contactItem.Configuration)
          .toEqual(summary);
        expect(contactItem.Topic)
          .toBe(expectedTopic);

        const inboundItem = inboundItems(environment)[0];

        expect(inboundItem.Subject)
          .toBe(expectedTopic);
        expect(inboundItem.Text)
          .toBe(CONFIGURATOR_INBOX_FALLBACK);
        expect((inboundItem.Metadata as Record<string, unknown>).configuration)
          .toEqual(summary);

        const published = JSON.parse(
          environment.sns.published[0].Message,
        ) as ContactMessagePayload;

        expect(published.configuration)
          .toEqual(configuration);
        expect(published.topic)
          .toBe(expectedTopic);
      },
    );

    it(
      "persists the validated attachment content type and sanitized filename",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          {
            uuidValues: [
              "message-1",
              "attachment-1",
              "attachment-2",
            ],
          },
        ));
        const event = await buildEvent(
          validFields,
          [
            {
              bytes: pdfBytes,
              name: "../CV final.pdf",
              type: "application/octet-stream",
            },
            {
              bytes: pngBytes,
              name: "screen.png",
              type: "text/plain",
            },
          ],
        );

        await handler(event);

        const contactItem = contactItems(environment)[0];
        const attachmentKeys = contactItem.AttachmentsKeys as string[];

        expect(attachmentKeys)
          .toEqual([
            "attachments/message-1/attachment-1-CV final.pdf",
            "attachments/message-1/attachment-2-screen.png",
          ]);

        const pdfObject = environment.s3.object(
          BUCKET,
          attachmentKeys[0],
        );
        const pngObject = environment.s3.object(
          BUCKET,
          attachmentKeys[1],
        );

        expect(pdfObject?.contentType)
          .toBe("application/pdf");
        expect(pngObject?.contentType)
          .toBe("image/png");
        expect(pdfObject?.metadata)
          .toMatchObject({
            attachmentId: "attachment-1",
            messageId: "message-1",
            originalName: "CV%20final.pdf",
          });

        const inboundItem = inboundItems(environment)[0];
        const attachments = inboundItem.Attachments as
          Record<string, unknown>[];

        expect(attachments)
          .toEqual([
            {
              contentType: "application/pdf",
              filename: "CV final.pdf",
              id: "0",
              s3Key: attachmentKeys[0],
              size: pdfBytes.length,
            },
            {
              contentType: "image/png",
              filename: "screen.png",
              id: "1",
              s3Key: attachmentKeys[1],
              size: pngBytes.length,
            },
          ]);
      },
    );

    it(
      "stores Polish filenames as ASCII-safe S3 metadata",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          { uuidValues: ["message-1", "attachment-1"] },
        ));
        const event = await buildEvent(
          validFields,
          [
            {
              bytes: pdfBytes,
              name: "załącznik_wycena.pdf",
              type: "application/pdf",
            },
          ],
        );

        await handler(event);

        const contactItem = contactItems(environment)[0];
        const [attachmentKey] = contactItem.AttachmentsKeys as string[];

        expect(attachmentKey)
          .toBe(
            "attachments/message-1/attachment-1-załącznik_wycena.pdf",
          );
        expect(environment.s3.object(
          BUCKET,
          attachmentKey,
        )?.metadata)
          .toMatchObject({
            originalName:
              "za%C5%82%C4%85cznik_wycena.pdf",
          });
      },
    );

    it(
      "validates every attachment before uploading any of them",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          {
            uuidValues: [
              "message-1",
              "attachment-1",
            ],
          },
        ));
        const event = await buildEvent(
          validFields,
          [
            {
              bytes: pdfBytes,
              name: "valid.pdf",
            },
            {
              bytes: Buffer.from("MZ executable bytes"),
              name: "invalid.pdf",
            },
          ],
        );

        await expect(handler(event))
          .rejects
          .toMatchObject({ code: "INVALID_ATTACHMENT" });
        expect(environment.s3.keys(BUCKET))
          .toEqual([]);
        expect(contactItems(environment))
          .toEqual([]);
      },
    );

    it(
      "rejects attachments that exceed the total decoded size budget",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const oneAndHalfMegabytes = 1_500_000;
        const oversizedTotal = Array.from(
          { length: 3 },
          (_, index) => ({
            bytes: Buffer.concat([
              Buffer.from("%PDF-1.4\n"),
              Buffer.alloc(oneAndHalfMegabytes, index + 1),
            ]),
            name: `file-${index}.pdf`,
          }),
        );
        const event = await buildEvent(
          validFields,
          oversizedTotal,
        );

        await expect(handler(event))
          .rejects
          .toMatchObject({
            code: "ATTACHMENT_TOTAL_TOO_LARGE",
            details: { maxTotalSizeMb: MAX_TOTAL_ATTACHMENT_SIZE_MB },
          });
        expect(environment.s3.keys(BUCKET))
          .toEqual([]);
        expect(contactItems(environment))
          .toEqual([]);
      },
    );

    it(
      "rejects more than the maximum number of attachments",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const files = Array.from(
          { length: MAX_ATTACHMENTS + 1 },
          (_, index) => ({
            bytes: pdfBytes,
            name: `file-${index}.pdf`,
          }),
        );
        const event = await buildEvent(
          validFields,
          files,
        );

        await expect(handler(event))
          .rejects
          .toMatchObject({ code: "TOO_MANY_ATTACHMENTS" });
      },
    );

    it(
      "rejects a single attachment above the per-file ceiling",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const event = await buildEvent(
          validFields,
          [
            {
              bytes: Buffer.concat([
                Buffer.from("%PDF-1.4\n"),
                Buffer.alloc(
                  MAX_ATTACHMENT_SIZE + 1,
                  1,
                ),
              ]),
              name: "huge.pdf",
            },
          ],
        );

        await expect(handler(event))
          .rejects
          .toMatchObject({ code: "ATTACHMENT_TOO_LARGE" });
      },
    );

    it(
      "rejects a spoofed extension whose magic bytes do not match",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          { uuidValues: ["message-1", "attachment-1"] },
        ));
        const event = await buildEvent(
          validFields,
          [
            {
              bytes: Buffer.from("MZ executable bytes"),
              name: "invoice.pdf",
            },
          ],
        );

        await expect(handler(event))
          .rejects
          .toMatchObject({ code: "INVALID_ATTACHMENT" });
      },
    );

    it(
      "rejects an empty attachment",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          { uuidValues: ["message-1", "attachment-1"] },
        ));
        const event = await buildEvent(
          validFields,
          [
            {
              bytes: Buffer.alloc(0),
              name: "empty.pdf",
            },
          ],
        );

        await expect(handler(event))
          .rejects
          .toMatchObject({ code: "EMPTY_ATTACHMENT" });
      },
    );

    it(
      "rejects a request without a multipart boundary",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));

        await expect(handler({
          body: Buffer.from("not multipart")
            .toString("base64"),
          contentType: "multipart/form-data",
          requestId: REQUEST_ID,
        }))
          .rejects
          .toMatchObject({ code: "INVALID_MULTIPART" });
      },
    );

    it(
      "rejects a malformed multipart body",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));

        await expect(handler({
          body: Buffer.from("not a multipart body")
            .toString("base64"),
          contentType: "multipart/form-data; boundary=broken",
          requestId: REQUEST_ID,
        }))
          .rejects
          .toMatchObject({ code: "INVALID_MULTIPART" });
      },
    );

    it(
      "rejects an invalid email address",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const event = await buildEvent({
          ...validFields,
          email: "user@localhost",
        });

        await expect(handler(event))
          .rejects
          .toMatchObject({ code: "INVALID_EMAIL" });
      },
    );

    it(
      "rejects an invalid configurator payload",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const event = await buildEvent({
          configuration: JSON.stringify({ t: "unknown" }),
          cooperation: "MVP_APP",
          email: validFields.email,
        });

        await expect(handler(event))
          .rejects
          .toMatchObject({ code: "INVALID_CONFIGURATION" });
      },
    );

    it(
      "rejects a request without a cooperation type",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const event = await buildEvent({
          description: validFields.description,
          email: validFields.email,
          topic: validFields.topic,
        });

        await expect(handler(event))
          .rejects
          .toMatchObject({ code: "INVALID_COOPERATION" });
      },
    );

    it(
      "includes the requestId on validation errors",
      async () => {
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(environment));
        const event = await buildEvent({
          ...validFields,
          cooperation: "UNKNOWN",
        });

        await expect(handler(event))
          .rejects
          .toThrow(/"requestId":"request-1"/u);
      },
    );

    it(
      "translates a DynamoDB failure into a generic internal error",
      async () => {
        const consoleError = vi.spyOn(console, "error")
          .mockReturnValue(undefined);
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          {
            overrides: {
              ddb: {
                send: () => {
                  throw new Error("dynamo-table-secret is down");
                },
              } as unknown as Pick<DynamoDBDocument, "send">,
            },
            uuidValues: ["message-1"],
          },
        ));
        const event = await buildEvent(validFields);

        await expect(handler(event))
          .rejects
          .toThrow("Internal error");
        expect(consoleError)
          .toHaveBeenCalledWith(
            "Contact message processing failed:",
            "Error: dynamo-table-secret is down",
          );

        consoleError.mockRestore();
      },
    );

    it(
      "marshals configurator submissions with optional undefined fields via real DynamoDBDocument",
      async () => {
        const putTables: string[] = [];
        const ddb = createDynamoDbDocument(new DynamoDBClient({
          credentials: {
            accessKeyId: "test",
            secretAccessKey: "test",
          },
          region: "eu-central-1",
          requestHandler: {
            handle: (request: { body?: unknown }) => {
              const serialized = typeof request.body === "string" ?
                request.body :
                (request.body instanceof Uint8Array ?
                  new TextDecoder()
                    .decode(request.body) :
                  "");

              if (serialized) {
                const parsed = JSON.parse(serialized) as {
                  TableName: string
                };

                putTables.push(parsed.TableName);
              }

              return Promise.resolve({
                response: {
                  body: Readable.from(["{}"]),
                  headers: {},
                  statusCode: 200,
                },
              });
            },
          } as never,
        }));
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          {
            overrides: { ddb },
            uuidValues: ["message-1"],
          },
        ));
        const event = await buildEvent({
          configuration: JSON.stringify(DEFAULT_CONFIGURATOR_STATES.audit),
          cooperation: "APP_COST_AUDIT",
          email: validFields.email,
        });

        await expect(handler(event))
          .resolves
          .toEqual({ messageDelivered: true });
        expect(putTables)
          .toEqual([
            CONTACT_TABLE,
            INBOUND_TABLE,
          ]);
        expect(environment.sns.published)
          .toHaveLength(1);
      },
    );

    it(
      "translates an S3 failure into a generic internal error",
      async () => {
        const consoleError = vi.spyOn(console, "error")
          .mockReturnValue(undefined);
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          {
            overrides: {
              s3: {
                send: () => {
                  throw new Error("bucket-secret is unavailable");
                },
              } as unknown as Pick<S3Client, "send">,
            },
            uuidValues: ["message-1", "attachment-1"],
          },
        ));
        const event = await buildEvent(
          validFields,
          [
            {
              bytes: pdfBytes,
              name: "cv.pdf",
            },
          ],
        );

        await expect(handler(event))
          .rejects
          .toThrow("Internal error");
        expect(consoleError)
          .toHaveBeenCalledWith(
            "Contact message processing failed:",
            "Error: bucket-secret is unavailable",
          );

        consoleError.mockRestore();
      },
    );

    it(
      "translates an SNS failure into a generic internal error",
      async () => {
        const consoleError = vi.spyOn(console, "error")
          .mockReturnValue(undefined);
        const environment = createEnvironment();
        const handler = createContactMessageHandler(createDeps(
          environment,
          {
            overrides: {
              sns: {
                send: () => {
                  throw new Error("topic-secret is unavailable");
                },
              } as unknown as Pick<SNSClient, "send">,
            },
            uuidValues: ["message-1"],
          },
        ));
        const event = await buildEvent(validFields);

        await expect(handler(event))
          .rejects
          .toThrow("Internal error");
        expect(consoleError)
          .toHaveBeenCalledWith(
            "Contact message processing failed:",
            "Error: topic-secret is unavailable",
          );

        consoleError.mockRestore();
      },
    );
  },
);
