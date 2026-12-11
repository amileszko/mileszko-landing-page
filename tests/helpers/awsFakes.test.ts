import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import { DecryptCommand, GenerateDataKeyCommand } from "@aws-sdk/client-kms";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { DeleteCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { describe, expect, it } from "vitest";

import { createTestAwsEnvironment } from "./awsFakes";

const TABLE = "InboundEmails";
const BUCKET = "inbound-mail";

const createDynamoEnvironment = () => createTestAwsEnvironment({
  tables: {
    [TABLE]: {
      partitionKey: "MessageId",
      sortKey: "ReceivedAt",
    },
  },
});

describe(
  "FakeDynamoDB",
  () => {
    it(
      "honors ConditionExpression on DeleteCommand",
      async () => {
        const environment = createDynamoEnvironment();

        await environment.clients.ddb.send(new PutCommand({
          Item: {
            MessageId: "message-1",
            ReceivedAt: "2026-01-01T00:00:00.000Z",
          },
          TableName: TABLE,
        }));

        await expect(environment.clients.ddb.send(new DeleteCommand({
          ConditionExpression: "attribute_not_exists(MessageId)",
          Key: {
            MessageId: "message-1",
            ReceivedAt: "2026-01-01T00:00:00.000Z",
          },
          TableName: TABLE,
        })))
          .rejects
          .toBeInstanceOf(ConditionalCheckFailedException);
        expect(environment.ddb.items(TABLE))
          .toHaveLength(1);

        await environment.clients.ddb.send(new DeleteCommand({
          ConditionExpression: "attribute_exists(MessageId)",
          Key: {
            MessageId: "message-1",
            ReceivedAt: "2026-01-01T00:00:00.000Z",
          },
          TableName: TABLE,
        }));
        expect(environment.ddb.items(TABLE))
          .toEqual([]);
      },
    );

    it(
      "rejects an ExclusiveStartKey without the sort key",
      async () => {
        const environment = createDynamoEnvironment();

        await environment.clients.ddb.send(new PutCommand({
          Item: {
            MessageId: "inbox",
            ReceivedAt: "2026-01-02T00:00:00.000Z",
          },
          TableName: TABLE,
        }));
        await environment.clients.ddb.send(new PutCommand({
          Item: {
            MessageId: "inbox",
            ReceivedAt: "2026-01-01T00:00:00.000Z",
          },
          TableName: TABLE,
        }));

        await expect(environment.clients.ddb.send(new QueryCommand({
          ExclusiveStartKey: { Id: "inbox" },
          ExpressionAttributeValues: { ":mailbox": "inbox" },
          KeyConditionExpression: "MessageId = :mailbox",
          Limit: 1,
          TableName: TABLE,
        })))
          .rejects
          .toMatchObject({
            name: "ValidationException",
          });
      },
    );

    it(
      "paginates a table without a sort key",
      async () => {
        const environment = createTestAwsEnvironment({
          tables: {
            [TABLE]: {
              indexes: {
                ByGroup: { partitionKey: "Group" },
              },
              partitionKey: "Id",
            },
          },
        });

        for (const id of [
          "a",
          "b",
          "c",
        ]) {
          await environment.clients.ddb.send(new PutCommand({
            Item: {
              Group: "g",
              Id: id,
            },
            TableName: TABLE,
          }));
        }

        const firstPage = await environment.clients.ddb.send(
          new QueryCommand({
            ExpressionAttributeValues: { ":group": "g" },
            IndexName: "ByGroup",
            KeyConditionExpression: "Group = :group",
            Limit: 1,
            TableName: TABLE,
          }),
        ) as unknown as {
          Items: { Id: string }[]
          LastEvaluatedKey?: { Group: string, Id: string }
        };

        expect(firstPage.Items.map(item => item.Id))
          .toEqual(["a"]);
        expect(firstPage.LastEvaluatedKey)
          .toEqual({
            Group: "g",
            Id: "a",
          });

        const secondPage = await environment.clients.ddb.send(
          new QueryCommand({
            ExclusiveStartKey: firstPage.LastEvaluatedKey,
            ExpressionAttributeValues: { ":group": "g" },
            IndexName: "ByGroup",
            KeyConditionExpression: "Group = :group",
            Limit: 1,
            TableName: TABLE,
          }),
        ) as unknown as { Items: { Id: string }[] };

        expect(secondPage.Items.map(item => item.Id))
          .toEqual(["b"]);
      },
    );

    it(
      "rejects index cursors with extra keys or a different mailbox",
      async () => {
        const environment = createTestAwsEnvironment({
          tables: {
            [TABLE]: {
              indexes: {
                MailboxReceivedAt: {
                  partitionKey: "Mailbox",
                  sortKey: "ReceivedAt",
                },
              },
              partitionKey: "MessageId",
            },
          },
        });

        await environment.clients.ddb.send(new PutCommand({
          Item: {
            Mailbox: "inbox",
            MessageId: "message-1",
            ReceivedAt: "2026-01-01T00:00:00.000Z",
          },
          TableName: TABLE,
        }));

        const startKey = {
          Mailbox: "inbox",
          MessageId: "message-1",
          ReceivedAt: "2026-01-01T00:00:00.000Z",
        };

        for (const invalidStartKey of [
          { ...startKey, Extra: "value" },
          { ...startKey, Mailbox: "archive" },
        ]) {
          await expect(environment.clients.ddb.send(new QueryCommand({
            ExclusiveStartKey: invalidStartKey,
            ExpressionAttributeValues: { ":mailbox": "inbox" },
            IndexName: "MailboxReceivedAt",
            KeyConditionExpression: "Mailbox = :mailbox",
            TableName: TABLE,
          })))
            .rejects
            .toMatchObject({
              name: "ValidationException",
            });
        }
      },
    );

    it(
      "sorts string keys by UTF-8 byte order",
      async () => {
        const environment = createDynamoEnvironment();

        for (const sort of [
          "ą",
          "a",
          "Z",
        ]) {
          await environment.clients.ddb.send(new PutCommand({
            Item: {
              MessageId: "inbox",
              ReceivedAt: sort,
            },
            TableName: TABLE,
          }));
        }

        const result = await environment.clients.ddb.send(new QueryCommand({
          ExpressionAttributeValues: { ":mailbox": "inbox" },
          KeyConditionExpression: "MessageId = :mailbox",
          TableName: TABLE,
        })) as unknown as { Items: { ReceivedAt: string }[] };

        expect(result.Items.map(item => item.ReceivedAt))
          .toEqual([
            "Z",
            "a",
            "ą",
          ]);
      },
    );
  },
);

describe(
  "FakeS3",
  () => {
    it(
      "rejects unknown buckets instead of creating them",
      async () => {
        const environment = createTestAwsEnvironment({
          buckets: [BUCKET],
        });

        const upload = environment.clients.s3.send(new PutObjectCommand({
          Body: Buffer.from("payload"),
          Bucket: "unknown-bucket",
          Key: "file.txt",
        }));

        await expect(upload)
          .rejects
          .toMatchObject({
            name: "NoSuchBucket",
          });
      },
    );

    it(
      "rejects non-ASCII metadata like real S3",
      async () => {
        const environment = createTestAwsEnvironment({
          buckets: [BUCKET],
        });

        const upload = environment.clients.s3.send(new PutObjectCommand({
          Body: Buffer.from("payload"),
          Bucket: BUCKET,
          Key: "file.pdf",
          Metadata: { originalName: "załącznik.pdf" },
        }));

        await expect(upload)
          .rejects
          .toThrow("non-ASCII characters");
      },
    );

    it(
      "rejects a non-ASCII ResponseContentDisposition",
      () => {
        const environment = createTestAwsEnvironment({
          buckets: [BUCKET],
        });

        expect(() => environment.s3.presignUrl(new GetObjectCommand({
          Bucket: BUCKET,
          Key: "file.pdf",
          ResponseContentDisposition:
            "attachment; filename=\"załącznik.pdf\"",
        })))
          .toThrow("must be printable ASCII");
      },
    );
  },
);

describe(
  "FakeKMS",
  () => {
    it(
      "binds EncryptionContext as GCM AAD",
      async () => {
        const environment = createTestAwsEnvironment();
        const ciphertext = environment.kms.encryptDataKey(
          Buffer.from("data-key"),
          { "aws:ses:message-id": "message-1" },
        );

        const wrongContext = environment.clients.kms.send(
          new DecryptCommand({
            CiphertextBlob: ciphertext,
            EncryptionContext: { "aws:ses:message-id": "message-2" },
          }),
        );

        await expect(wrongContext)
          .rejects
          .toThrow();

        const rightContext = environment.clients.kms.send(
          new DecryptCommand({
            CiphertextBlob: ciphertext,
            EncryptionContext: { "aws:ses:message-id": "message-1" },
          }),
        );

        await expect(rightContext)
          .resolves
          .toMatchObject({
            Plaintext: Buffer.from("data-key"),
          });
      },
    );

    it(
      "binds GenerateDataKey context to the returned ciphertext",
      async () => {
        const environment = createTestAwsEnvironment();
        const result = await environment.clients.kms.send(
          new GenerateDataKeyCommand({
            EncryptionContext: { "aws:ses:rule-name": "rule-1" },
            KeyId: "alias/ses",
            KeySpec: "AES_256",
          }),
        ) as { CiphertextBlob: Uint8Array, Plaintext: Uint8Array };

        const wrongContext = environment.clients.kms.send(
          new DecryptCommand({
            CiphertextBlob: Buffer.from(result.CiphertextBlob),
            EncryptionContext: { "aws:ses:rule-name": "rule-2" },
          }),
        );

        await expect(wrongContext)
          .rejects
          .toThrow();

        const rightContext = environment.clients.kms.send(
          new DecryptCommand({
            CiphertextBlob: Buffer.from(result.CiphertextBlob),
            EncryptionContext: { "aws:ses:rule-name": "rule-1" },
          }),
        );

        await expect(rightContext)
          .resolves
          .toMatchObject({
            Plaintext: result.Plaintext,
          });
      },
    );
  },
);
