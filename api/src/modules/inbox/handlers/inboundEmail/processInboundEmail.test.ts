import { PutObjectCommand } from "@aws-sdk/client-s3";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  MAX_INBOUND_ATTACHMENT_SIZE,
  MAX_INBOUND_ATTACHMENTS,
  MAX_MESSAGE_ID_LENGTH,
} from "@mileszko-landing-page/inbox";
import { type S3Event } from "aws-lambda";
import { createCipheriv, randomBytes } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

import {
  createTestAwsEnvironment,
} from "../../../../../../tests/helpers/awsFakes";
import {
  createInboundEmailProcessor,
  getTopHeaderText,
  type InboundEmailProcessorDeps,
  MAX_INBOUND_TEXT_LENGTH,
} from "./processInboundEmail";

const TABLE = "InboundEmails";
const BUCKET = "inbound-mail";
const FIXED_NOW = new Date("2026-02-03T04:05:06.000Z");
const RAW_KEY = "inbound/raw-1";
const RETENTION_SECONDS = 365 * 24 * 60 * 60;
const PDF_BASE64 = Buffer.from("%PDF-1.4\nfake pdf body\n%%EOF\n")
  .toString("base64");

const createEnvironment = () => createTestAwsEnvironment({
  buckets: [BUCKET],
  tables: {
    [TABLE]: { partitionKey: "MessageId" },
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
  {
    uuidValues = ["storage-1"],
  }: { uuidValues?: string[] } = {},
): InboundEmailProcessorDeps => ({
  config: {
    bucketName: BUCKET,
    tableName: TABLE,
  },
  ddb: environment.clients.ddb,
  kms: environment.clients.kms,
  now: () => FIXED_NOW,
  s3: environment.clients.s3,
  uuid: createSequence(uuidValues),
});

const buildEvent = (...keys: string[]): S3Event => ({
  Records: keys.map(key => ({
    s3: {
      object: {
        key: encodeURIComponent(key),
      },
    },
  })),
} as unknown as S3Event);

const seedRawEmail = async (
  environment: ReturnType<typeof createEnvironment>,
  body: Buffer,
  metadata?: Record<string, string>,
): Promise<void> => {
  await environment.s3.send(new PutObjectCommand({
    Body: body,
    Bucket: BUCKET,
    Key: RAW_KEY,
    ...(metadata && { Metadata: metadata }),
  }));
};

const encryptRawEmail = (
  environment: ReturnType<typeof createEnvironment>,
  rawEmail: Buffer,
) => {
  const dataKey = randomBytes(32);
  const initializationVector = randomBytes(12);
  const cipher = createCipheriv(
    "aes-256-gcm",
    dataKey,
    initializationVector,
  );
  const encrypted = Buffer.concat([
    cipher.update(rawEmail),
    cipher.final(),
  ]);
  const encryptionContext = {
    "aws:ses:message-id": "encrypted@mail.gmail.com",
    "aws:ses:rule-name": "rule-1",
    "aws:ses:source-account": "111111111111",
  };

  return {
    body: Buffer.concat([
      encrypted,
      cipher.getAuthTag(),
    ]),
    metadata: {
      "x-amz-cek-alg": "AES/GCM/NoPadding",
      "x-amz-iv": initializationVector.toString("base64"),
      "x-amz-key-v2": environment.kms.encryptDataKey(
        dataKey,
        encryptionContext,
      )
        .toString("base64"),
      "x-amz-matdesc": JSON.stringify(encryptionContext),
      "x-amz-tag-len": "128",
    },
  };
};

const plainEmail = (
  overrides: { "body"?: string, "Message-ID"?: string } = {},
): Buffer =>
  Buffer.from([
    "From: Client <client@example.com>",
    "To: kontakt@b2b.mileszko.pl",
    "Subject: Test subject",
    `Message-ID: <${overrides["Message-ID"] ?? "plain@mail.gmail.com"}>`,
    "Date: Mon, 02 Feb 2026 03:04:05 +0000",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    overrides.body ?? "Hello from the client.",
  ].join("\r\n"));

const multipartEmail = (): Buffer => Buffer.from([
  "From: Client <client@example.com>",
  "To: kontakt@b2b.mileszko.pl",
  "Subject: Z załącznikami",
  "Message-ID: <multipart@mail.gmail.com>",
  "Date: Mon, 02 Feb 2026 03:04:05 +0000",
  "MIME-Version: 1.0",
  "Content-Type: multipart/mixed; boundary=\"b1\"",
  "",
  "--b1",
  "Content-Type: text/html; charset=utf-8",
  "",
  "<p>Hello <b>world</b><script>alert(1)</script></p>",
  "--b1",
  "Content-Type: application/pdf; name=\"evil.pdf\"",
  "Content-Disposition: attachment; filename=\"../../evil.pdf\"",
  "Content-Transfer-Encoding: base64",
  "",
  PDF_BASE64,
  "--b1",
  "Content-Type: text/html; name=\"page.html\"",
  "Content-Disposition: attachment; filename=\"page.html\"",
  "Content-Transfer-Encoding: base64",
  "",
  Buffer.from("<html>page</html>")
    .toString("base64"),
  "--b1--",
].join("\r\n"));

const items = (
  environment: ReturnType<typeof createEnvironment>,
) => environment.ddb.items(TABLE);

describe(
  "getTopHeaderText",
  () => {
    it(
      "reads the first line of a string header",
      () => {
        expect(getTopHeaderText("first line\r\nsecond line"))
          .toBe("first line");
      },
    );

    it(
      "reads the first string from a repeated header",
      () => {
        expect(getTopHeaderText(["first", "second"]))
          .toBe("first");
        expect(getTopHeaderText([42, "second"]))
          .toBe("second");
      },
    );

    it(
      "returns an empty string for unsupported headers",
      () => {
        expect(getTopHeaderText(undefined))
          .toBe("");
        expect(getTopHeaderText({ value: "x" }))
          .toBe("");
      },
    );
  },
);

describe(
  "processInboundEmail",
  () => {
    it(
      "stores a plaintext inbound email with its RFC message id",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));

        await seedRawEmail(environment, plainEmail());
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item)
          .toMatchObject({
            Attachments: [],
            Direction: "inbound",
            From: "\"Client\" <client@example.com>",
            Mailbox: "inbox",
            MessageId: "plain@mail.gmail.com",
            ReceivedAt: FIXED_NOW.toISOString(),
            ReplyTo: "client@example.com",
            RfcMessageId: "plain@mail.gmail.com",
            S3Key: RAW_KEY,
            SentAt: "2026-02-02T03:04:05.000Z",
            Subject: "Test subject",
            Text: "Hello from the client.",
            To: "kontakt@b2b.mileszko.pl",
          });
        expect(item.ExpiresAt)
          .toBe(Math.floor(FIXED_NOW.getTime() / 1000) + RETENTION_SECONDS);
        expect(item.Quarantined)
          .toBeUndefined();
        expect(item.AuthVerdict)
          .toBeUndefined();
      },
    );

    it(
      "decrypts an SES-encrypted email and sanitizes attachments (BUG-05)",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const encrypted = encryptRawEmail(
          environment,
          multipartEmail(),
        );

        await seedRawEmail(
          environment,
          encrypted.body,
          encrypted.metadata,
        );
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);
        const attachments = item.Attachments as {
          contentType: string
          filename: string
          s3Key: string
        }[];

        expect(environment.kms.decryptedContexts)
          .toHaveLength(1);
        expect(environment.kms.decryptedContexts[0])
          .toEqual({
            "aws:ses:message-id": "encrypted@mail.gmail.com",
            "aws:ses:rule-name": "rule-1",
            "aws:ses:source-account": "111111111111",
          });
        expect(attachments)
          .toHaveLength(2);
        expect(attachments[0])
          .toMatchObject({
            contentType: "application/pdf",
            filename: "evil.pdf",
            s3Key: "mail/storage-1/attachments/0-evil.pdf",
          });
        expect(attachments[1])
          .toMatchObject({
            contentType: "application/octet-stream",
            filename: "page.html",
            s3Key: "mail/storage-1/attachments/1-page.html",
          });
        expect(environment.s3.object(
          BUCKET,
          attachments[0].s3Key,
        )?.contentType)
          .toBe("application/pdf");
        expect(environment.s3.object(
          BUCKET,
          attachments[1].s3Key,
        )?.contentType)
          .toBe("application/octet-stream");
        expect(item.Text)
          .toContain("Hello world");
        expect(item.Text)
          .not.toContain("alert(1)");
      },
    );

    it(
      "falls back to a UUID when the message has no RFC message id",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(
          environment,
          { uuidValues: ["storage-1", "message-fallback"] },
        ));
        const raw = Buffer.from(plainEmail()
          .toString("utf8")
          .replace("Message-ID: <plain@mail.gmail.com>\r\n", ""));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.MessageId)
          .toBe("message-fallback");
        expect(item.RfcMessageId)
          .toBeUndefined();
      },
    );

    it(
      "cannot overwrite an existing record with a spoofed Message-ID (BUG-05)",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(
          environment,
          { uuidValues: ["storage-2", "collision-1"] },
        ));

        await environment.ddb.send(new PutCommand({
          Item: {
            Attachments: [],
            Direction: "inbound",
            ExpiresAt: 0,
            From: "original@example.com",
            Mailbox: "inbox",
            MessageId: "plain@mail.gmail.com",
            ReceivedAt: "2026-01-01T00:00:00.000Z",
            ReplyTo: "original@example.com",
            Subject: "Original",
            Text: "Original",
            To: "kontakt@b2b.mileszko.pl",
          },
          TableName: TABLE,
        }));
        await seedRawEmail(
          environment,
          plainEmail({ body: "Spoofed duplicate." }),
        );
        await handler(buildEvent(RAW_KEY));

        const stored = items(environment);
        const duplicate = stored.find(item =>
          item.MessageId === "plain@mail.gmail.com#collision-1");

        expect(stored)
          .toHaveLength(2);
        expect(stored.find(item =>
          item.MessageId === "plain@mail.gmail.com")?.Text)
          .toBe("Original");
        expect(duplicate)
          .toMatchObject({
            RfcMessageId: "plain@mail.gmail.com",
            Text: "Spoofed duplicate.",
          });
      },
    );

    it(
      "persists SPF/DKIM/DMARC verdicts and quarantines failures (BUG-05)",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from([
          "From: Spoofed <spoofed@example.com>",
          "To: kontakt@b2b.mileszko.pl",
          "Subject: Spoof attempt",
          "Message-ID: <spoof@mail.gmail.com>",
          "Date: Mon, 02 Feb 2026 03:04:05 +0000",
          "Authentication-Results: mx.example; spf=fail dkim=pass dmarc=fail",
          "X-SES-Spam-Verdict: FAIL",
          "X-SES-Virus-Verdict: PASS",
          "Content-Type: text/plain; charset=utf-8",
          "",
          "Spoofed body",
        ].join("\r\n"));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.AuthVerdict)
          .toEqual({
            dkim: "pass",
            dmarc: "fail",
            spam: "fail",
            spf: "fail",
            virus: "pass",
          });
        expect(item.Quarantined)
          .toBe(true);
      },
    );

    it(
      "drops virus-failed emails before uploading attachments or storing a record",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from(
          multipartEmail()
            .toString("utf8")
            .replace(
              "MIME-Version: 1.0",
              "X-SES-Virus-Verdict: FAIL\r\nMIME-Version: 1.0",
            ),
        );
        const warn = vi.spyOn(console, "warn")
          .mockImplementation(() => { /* expected drop warning */ });

        try {
          await seedRawEmail(environment, raw);
          await handler(buildEvent(RAW_KEY));

          expect(items(environment))
            .toEqual([]);
          expect(environment.s3.keys(BUCKET))
            .toEqual([RAW_KEY]);
          expect(warn)
            .toHaveBeenCalledWith({
              event: "inbound_email_dropped_virus",
              key: RAW_KEY,
            });
        }
        finally {
          warn.mockRestore();
        }
      },
    );

    it(
      "cannot bypass quarantine with duplicate verdict headers (BUG-05)",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from([
          "From: Spoofed <spoofed@example.com>",
          "To: kontakt@b2b.mileszko.pl",
          "Subject: Duplicate verdicts",
          "Message-ID: <duplicate-verdicts@mail.gmail.com>",
          "Date: Mon, 02 Feb 2026 03:04:05 +0000",
          "Authentication-Results: mx.example; spf=fail dkim=pass dmarc=fail",
          "Authentication-Results: mx.example; spf=pass dkim=pass dmarc=pass",
          "X-SES-Spam-Verdict: FAIL",
          "X-SES-Spam-Verdict: PASS",
          "X-SES-Virus-Verdict: PASS",
          "X-SES-Virus-Verdict: PASS",
          "Content-Type: text/plain; charset=utf-8",
          "",
          "Spoofed body",
        ].join("\r\n"));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.AuthVerdict)
          .toEqual({
            dkim: "pass",
            dmarc: "fail",
            spam: "fail",
            spf: "fail",
            virus: "pass",
          });
        expect(item.Quarantined)
          .toBe(true);
      },
    );

    it(
      "falls back to empty sender and no SentAt when headers are absent",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from(plainEmail()
          .toString("utf8")
          .replace(/^From:.*\r\n/imu, "")
          .replace(/^Date:.*\r\n/imu, ""));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.From)
          .toBe("");
        expect(item.SentAt)
          .toBeUndefined();
        expect(item.AuthVerdict)
          .toBeUndefined();
      },
    );

    it(
      "joins multiple recipients and records only present SES verdicts",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from(plainEmail()
          .toString("utf8")
          .replace(
            "To: kontakt@b2b.mileszko.pl",
            "To: first@example.com, second@example.com",
          )
          .replace(
            "Content-Type: text/plain; charset=utf-8",
            "X-SES-Spam-Verdict: PASS\r\nContent-Type: text/plain; charset=utf-8",
          ));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.To)
          .toBe("first@example.com, second@example.com");
        expect(item.AuthVerdict)
          .toEqual({ spam: "pass" });
        expect(item.Quarantined)
          .toBeUndefined();
      },
    );

    it(
      "records a virus verdict when the spam header is absent",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from(plainEmail()
          .toString("utf8")
          .replace(
            "Content-Type: text/plain; charset=utf-8",
            "X-SES-Virus-Verdict: PASS\r\nContent-Type: text/plain; charset=utf-8",
          ));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.AuthVerdict)
          .toEqual({ virus: "pass" });
      },
    );

    it(
      "truncates stored text to the inbound text ceiling",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));

        await seedRawEmail(
          environment,
          plainEmail({ body: "x".repeat(MAX_INBOUND_TEXT_LENGTH + 100) }),
        );
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect((item.Text as string).length)
          .toBe(MAX_INBOUND_TEXT_LENGTH);
      },
    );

    it(
      "falls back to a UUID for an oversized RFC message id",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(
          environment,
          { uuidValues: ["storage-1", "fallback-message"] },
        ));
        const raw = Buffer.from(plainEmail({
          "Message-ID": `${"a".repeat(MAX_MESSAGE_ID_LENGTH + 1)}@mail.gmail.com`,
        }));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.MessageId)
          .toBe("fallback-message");
        expect(item.RfcMessageId)
          .toBeUndefined();
      },
    );

    it(
      "rejects an S3 object without a body and a KMS key without plaintext",
      async () => {
        const environment = createEnvironment();
        const noBodyHandler = createInboundEmailProcessor({
          ...createDeps(environment),
          s3: {
            send: () => Promise.resolve({}),
          },
        });

        await expect(noBodyHandler(buildEvent(RAW_KEY)))
          .rejects
          .toThrow("has no body");

        const encrypted = encryptRawEmail(environment, plainEmail());

        await seedRawEmail(
          environment,
          encrypted.body,
          encrypted.metadata,
        );

        const noKeyHandler = createInboundEmailProcessor({
          ...createDeps(environment),
          kms: {
            send: () => Promise.resolve({}),
          },
        });

        await expect(noKeyHandler(buildEvent(RAW_KEY)))
          .rejects
          .toThrow("decryption returned no key");
      },
    );

    it(
      "uses the real clock and UUID when dependencies are omitted",
      async () => {
        const environment = createEnvironment();
        const deps = createDeps(environment);
        const handler = createInboundEmailProcessor({
          config: deps.config,
          ddb: deps.ddb,
          kms: deps.kms,
          s3: deps.s3,
        });

        const raw = Buffer.from(plainEmail()
          .toString("utf8")
          .replace(/^Message-ID:.*\r\n/imu, ""));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(Number.isNaN(Date.parse(item.ReceivedAt as string)))
          .toBe(false);
        expect(item.MessageId)
          .toMatch(/^[0-9a-f-]{36}$/u);
      },
    );

    it(
      "does not let a future Date header pin the inbox order (BUG-05)",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from([
          "From: Spoofed <spoofed@example.com>",
          "To: kontakt@b2b.mileszko.pl",
          "Subject: Future message",
          "Message-ID: <future@mail.gmail.com>",
          "Date: Thu, 31 Dec 2099 23:59:59 +0000",
          "Content-Type: text/plain; charset=utf-8",
          "",
          "Future body",
        ].join("\r\n"));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.ReceivedAt)
          .toBe(FIXED_NOW.toISOString());
        expect(item.SentAt)
          .toBeUndefined();
      },
    );

    it(
      "skips attachments whose decoded content exceeds the size ceiling",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const oversized = Buffer.alloc(MAX_INBOUND_ATTACHMENT_SIZE + 1, 1);
        const raw = Buffer.from([
          "From: Client <client@example.com>",
          "To: kontakt@b2b.mileszko.pl",
          "Subject: Oversized attachment",
          "Message-ID: <oversized@mail.gmail.com>",
          "MIME-Version: 1.0",
          "Content-Type: multipart/mixed; boundary=\"b1\"",
          "",
          "--b1",
          "Content-Type: application/pdf",
          "Content-Disposition: attachment; filename=\"large.pdf\"",
          "Content-Transfer-Encoding: base64",
          "",
          oversized.toString("base64"),
          "--b1--",
        ].join("\r\n"));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.Attachments)
          .toEqual([]);
        expect(environment.s3.keys(BUCKET))
          .toEqual([RAW_KEY]);
      },
    );

    it(
      "caps the number of persisted attachments",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const parts = Array.from(
          { length: MAX_INBOUND_ATTACHMENTS + 1 },
          (_, index) => [
            "--b1",
            "Content-Type: application/pdf",
            `Content-Disposition: attachment; filename="file-${index}.pdf"`,
            "Content-Transfer-Encoding: base64",
            "",
            PDF_BASE64,
          ].join("\r\n"),
        );
        const raw = Buffer.from([
          "From: Client <client@example.com>",
          "To: kontakt@b2b.mileszko.pl",
          "Subject: Many files",
          "Message-ID: <many@mail.gmail.com>",
          "MIME-Version: 1.0",
          "Content-Type: multipart/mixed; boundary=\"b1\"",
          "",
          ...parts,
          "--b1--",
        ].join("\r\n"));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.Attachments)
          .toHaveLength(MAX_INBOUND_ATTACHMENTS);
      },
    );

    it(
      "persists normalized In-Reply-To and References thread root identifiers",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from([
          "From: Client <client@example.com>",
          "To: kontakt@b2b.mileszko.pl",
          "Subject: Re: Wycena MVP",
          "Message-ID: <reply-2@mail.example.com>",
          "In-Reply-To: <reply-1@b2b.mileszko.pl>",
          "References: <root-msg@mail.example.com> <reply-1@b2b.mileszko.pl>",
          "Content-Type: text/plain; charset=utf-8",
          "",
          "Dziękuję za odpowiedź.",
        ].join("\r\n"));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.InReplyTo)
          .toBe("reply-1@b2b.mileszko.pl");
        expect(item.ThreadId)
          .toBe("root-msg@mail.example.com");
      },
    );

    it(
      "falls back to In-Reply-To as ThreadId when References is absent",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const raw = Buffer.from([
          "From: Client <client@example.com>",
          "To: kontakt@b2b.mileszko.pl",
          "Subject: Re: Wycena MVP",
          "Message-ID: <reply-only@mail.example.com>",
          "In-Reply-To: <parent@b2b.mileszko.pl>",
          "Content-Type: text/plain; charset=utf-8",
          "",
          "Kolejna wiadomość.",
        ].join("\r\n"));

        await seedRawEmail(environment, raw);
        await handler(buildEvent(RAW_KEY));

        const [item] = items(environment);

        expect(item.InReplyTo)
          .toBe("parent@b2b.mileszko.pl");
        expect(item.ThreadId)
          .toBe("parent@b2b.mileszko.pl");
      },
    );

    it(
      "skips the SES setup notification and non-inbound objects",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));

        await handler(buildEvent(
          "inbound/AMAZON_SES_SETUP_NOTIFICATION",
          "other/object",
        ));

        expect(items(environment))
          .toEqual([]);
      },
    );

    it(
      "propagates a missing S3 object for DLQ retry",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));

        await expect(handler(buildEvent(RAW_KEY)))
          .rejects
          .toThrow("The specified key does not exist.");
      },
    );

    it(
      "propagates a KMS access failure for DLQ retry",
      async () => {
        const environment = createEnvironment();
        const handler = createInboundEmailProcessor(createDeps(environment));
        const encrypted = encryptRawEmail(
          environment,
          plainEmail(),
        );

        await seedRawEmail(
          environment,
          encrypted.body,
          encrypted.metadata,
        );
        environment.kms.failNextDecrypt = true;

        await expect(handler(buildEvent(RAW_KEY)))
          .rejects
          .toThrow("User is not authorized.");
      },
    );
  },
);
