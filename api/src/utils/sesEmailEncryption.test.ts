import { createCipheriv, randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";

import { decryptSesEmail } from "./sesEmailEncryption";

const dataKey = randomBytes(32);
const initializationVector = randomBytes(12);
const encryptionContext = {
  "aws:ses:message-id": "message-1",
  "aws:ses:rule-name": "rule-1",
  "aws:ses:source-account": "111111111111",
};

const encrypt = (plaintext: Buffer) => {
  const cipher = createCipheriv(
    "aes-256-gcm",
    dataKey,
    initializationVector,
  );
  const encrypted = Buffer.concat([
    cipher.update(plaintext),
    cipher.final(),
  ]);

  return {
    body: Buffer.concat([
      encrypted,
      cipher.getAuthTag(),
    ]),
    metadata: {
      "x-amz-cek-alg": "AES/GCM/NoPadding",
      "x-amz-iv": initializationVector.toString("base64"),
      "x-amz-key-v2": Buffer.from("wrapped-key")
        .toString("base64"),
      "x-amz-matdesc": JSON.stringify(encryptionContext),
      "x-amz-tag-len": "128",
    },
  };
};

const decryptDataKey = () => Promise.resolve(dataKey);

describe(
  "decryptSesEmail",
  () => {
    it(
      "decrypts an SES encrypted message",
      async () => {
        const plaintext = Buffer.from("From: sender@example.com\n\nHello");
        const { body, metadata } = encrypt(plaintext);

        const result = await decryptSesEmail(
          body,
          metadata,
          { decryptDataKey },
        );

        expect(result.equals(plaintext))
          .toBe(true);
      },
    );

    it(
      "passes through unencrypted messages",
      async () => {
        const body = Buffer.from("From: sender@example.com\n\nHello");

        await expect(decryptSesEmail(
          body,
          {},
          { decryptDataKey },
        ))
          .resolves
          .toEqual(body);
      },
    );

    it(
      "passes the encrypted key and context to KMS",
      async () => {
        const { body, metadata } = encrypt(Buffer.from("Hello"));
        const received: {
          ciphertext?: Buffer
          context?: Record<string, string>
        } = {};

        await decryptSesEmail(
          body,
          metadata,
          {
            decryptDataKey: (ciphertext, context) => {
              received.ciphertext = ciphertext;
              received.context = context;

              return Promise.resolve(dataKey);
            },
          },
        );

        expect(received.ciphertext?.toString())
          .toBe("wrapped-key");
        expect(received.context)
          .toEqual(encryptionContext);
      },
    );

    it(
      "rejects an unsupported encryption algorithm",
      async () => {
        const { body } = encrypt(Buffer.from("Hello"));

        await expect(decryptSesEmail(
          body,
          { "x-amz-cek-alg": "AES/CBC/PKCS5Padding" },
          { decryptDataKey },
        ))
          .rejects
          .toThrow("Unsupported SES email encryption");
      },
    );

    it(
      "rejects incomplete encryption metadata",
      async () => {
        await expect(decryptSesEmail(
          Buffer.from("Hello"),
          { "x-amz-cek-alg": "AES/GCM/NoPadding" },
          { decryptDataKey },
        ))
          .rejects
          .toThrow("encryption metadata is incomplete");
      },
    );

    it(
      "rejects a tampered message",
      async () => {
        const plaintext = Buffer.from("Hello");
        const { body, metadata } = encrypt(plaintext);
        body[0] ^= 0xFF;

        await expect(decryptSesEmail(
          body,
          metadata,
          { decryptDataKey },
        ))
          .rejects
          .toThrow();
      },
    );

    it.each([
      "not-json",
      "[]",
      "\"string\"",
      JSON.stringify({ "aws:ses:message-id": 1 }),
      JSON.stringify({ "aws:ses:message-id": true }),
    ])(
      "rejects an invalid material description %s",
      async (materialDescription) => {
        const { body, metadata } = encrypt(Buffer.from("Hello"));

        await expect(decryptSesEmail(
          body,
          {
            ...metadata,
            "x-amz-matdesc": materialDescription,
          },
          { decryptDataKey },
        ))
          .rejects
          .toThrow("material description is");
      },
    );

    it.each([
      31,
      33,
    ])(
      "rejects a %i-byte data key",
      async (keyLength) => {
        const { body, metadata } = encrypt(Buffer.from("Hello"));

        await expect(decryptSesEmail(
          body,
          metadata,
          { decryptDataKey: () => Promise.resolve(Buffer.alloc(keyLength)) },
        ))
          .rejects
          .toThrow("data key has an unexpected length");
      },
    );

    it.each([
      "0",
      "88",
      "96.5",
      "136",
      "NaN",
      "not-a-number",
    ])(
      "rejects an invalid authentication tag length %s",
      async (tagLength) => {
        const { body, metadata } = encrypt(Buffer.from("Hello"));

        await expect(decryptSesEmail(
          body,
          {
            ...metadata,
            "x-amz-tag-len": tagLength,
          },
          { decryptDataKey },
        ))
          .rejects
          .toThrow("authentication tag is invalid");
      },
    );

    it(
      "rejects a body shorter than the authentication tag",
      async () => {
        const { metadata } = encrypt(Buffer.from("Hello"));

        await expect(decryptSesEmail(
          Buffer.from("short"),
          metadata,
          { decryptDataKey },
        ))
          .rejects
          .toThrow("authentication tag is invalid");
      },
    );

    it(
      "propagates a KMS access failure",
      async () => {
        const { body, metadata } = encrypt(Buffer.from("Hello"));

        await expect(decryptSesEmail(
          body,
          metadata,
          {
            decryptDataKey: () => Promise.reject(
              new Error("User is not authorized."),
            ),
          },
        ))
          .rejects
          .toThrow("User is not authorized.");
      },
    );
  },
);
