import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import {
  DecryptCommand,
  GenerateDataKeyCommand,
  type KMSClient,
} from "@aws-sdk/client-kms";
import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  PutObjectCommand,
  type S3Client,
} from "@aws-sdk/client-s3";
import { SendEmailCommand, type SESv2Client } from "@aws-sdk/client-sesv2";
import { PublishCommand, type SNSClient } from "@aws-sdk/client-sns";
import {
  DeleteCommand,
  type DynamoDBDocument,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

/* eslint-disable unicorn/consistent-class-member-order, perfectionist/sort-classes -- fake clients keep the public API above private helpers */

const PRINTABLE_ASCII = /^[\u{20}-\u{7E}]*$/u;

type DynamoDbCommand =
  | DeleteCommand |
  GetCommand |
  PutCommand |
  QueryCommand |
  UpdateCommand;
type DynamoDbItem = Record<string, unknown>;

interface FakeTableConfig {
  indexes?: Record<string, { partitionKey: string, sortKey?: string }>
  partitionKey: string
  sortKey?: string
}

interface PublishedSnsMessage {
  Message: string
  Subject?: string
  TopicArn: string
}

interface TestAwsEnvironmentOptions {
  buckets?: string[]
  kms?: { failNextDecrypt?: boolean }
  presignUrl?: (command: GetObjectCommand) => string
  tables?: Record<string, FakeTableConfig>
}

const cloneItem = (item: DynamoDbItem): DynamoDbItem =>
  structuredClone(item);

const compareValues = (left: unknown, right: unknown): number => {
  return typeof left === "number" && typeof right === "number" ?
    left - right :
    Buffer.compare(
      Buffer.from(String(left), "utf8"),
      Buffer.from(String(right), "utf8"),
    );
};

const resolveAttributeName = (
  name: string,
  names?: Record<string, string>,
): string => {
  const trimmed = name.trim();

  return trimmed.startsWith("#") ?
    (names?.[trimmed] ?? trimmed) :
    trimmed;
};

const conditionalCheckFailed = (): never => {
  throw new ConditionalCheckFailedException({
    $metadata: {},
    message: "The conditional request failed",
  });
};

const rejected = (error: unknown): Promise<never> =>
  // eslint-disable-next-line promise/no-promise-in-callback -- fake rejects
  Promise.reject(
    error instanceof Error ?
      error :
      new Error(String(error)),
  );

const createNamedError = (
  name: string,
  message: string,
): Error => {
  const error = new Error(message);

  Object.defineProperty(
    error,
    "name",
    {
      configurable: true,
      value: name,
    },
  );

  return error;
};

const assertCondition = (
  expression: string | undefined,
  item: DynamoDbItem | undefined,
  names?: Record<string, string>,
): void => {
  if (!expression) {
    return;
  }

  const normalized = expression.replaceAll(/\s+/gu, " ")
    .trim();
  const notExists = /^attribute_not_exists\(([^)]+)\)$/u.exec(normalized);
  const exists = /^attribute_exists\(([^)]+)\)$/u.exec(normalized);

  if (notExists) {
    const attribute = resolveAttributeName(
      notExists[1],
      names,
    );

    if (item && attribute in item) {
      conditionalCheckFailed();
    }

    return;
  }

  if (exists) {
    const attribute = resolveAttributeName(
      exists[1],
      names,
    );

    if (!item || !(attribute in item)) {
      conditionalCheckFailed();
    }

    return;
  }

  throw new Error(`FakeDynamoDB does not support condition: ${normalized}`);
};

const applyUpdateAssignment = (
  operation: string,
  assignment: string,
  item: DynamoDbItem,
  names: Record<string, string> | undefined,
  values: Record<string, unknown> | undefined,
): void => {
  switch (operation) {
    case "ADD": {
      const match = /^(#?[A-Za-z0-9_]+)\s+(:\w+)$/u.exec(assignment);

      if (!match) {
        throw new Error(`FakeDynamoDB cannot parse ADD "${assignment}"`);
      }

      const attribute = resolveAttributeName(
        match[1],
        names,
      );
      const delta = values?.[match[2]];

      if (typeof delta === "number") {
        item[attribute] = Number(item[attribute] ?? 0) + delta;
      }

      return;
    }
    case "REMOVE": {
      Reflect.deleteProperty(
        item,
        resolveAttributeName(
          assignment,
          names,
        ),
      );

      return;
    }
    case "SET": {
      const match = /^(#?[A-Za-z0-9_]+)\s*=\s*(:\w+)$/u.exec(assignment);

      if (!match) {
        throw new Error(`FakeDynamoDB cannot parse SET "${assignment}"`);
      }

      item[resolveAttributeName(
        match[1],
        names,
      )] = values?.[match[2]];

      return;
    }
    default: {
      const match = /^(#?[A-Za-z0-9_]+)\s+(:\w+)$/u.exec(assignment);

      if (!match) {
        throw new Error(`FakeDynamoDB cannot parse DELETE "${assignment}"`);
      }

      const attribute = resolveAttributeName(
        match[1],
        names,
      );
      const delta = values?.[match[2]];

      if (Array.isArray(item[attribute]) && Array.isArray(delta)) {
        item[attribute] = (item[attribute] as unknown[])
          .filter(value => !delta.includes(value));
      }
    }
  }
};

const applyUpdateExpression = (
  item: DynamoDbItem,
  expression: string,
  names: Record<string, string> | undefined,
  values: Record<string, unknown> | undefined,
): void => {
  // eslint-disable-next-line @stylistic/max-len -- single grammar token
  const sections = /\b(SET|REMOVE|ADD|DELETE)\b\s+([\s\S]*?)(?=\b(?:SET|REMOVE|ADD|DELETE)\b|$)/giu;

  for (const section of expression.matchAll(sections)) {
    const operation = section[1].toUpperCase();
    const assignments = section[2]
      .split(",")
      .map(assignment => assignment.trim())
      .filter(assignment => assignment.length > 0);

    for (const assignment of assignments) {
      applyUpdateAssignment(
        operation,
        assignment,
        item,
        names,
        values,
      );
    }
  }
};

const keyAttributesFor = (
  config: FakeTableConfig,
  indexName?: string,
): { partitionKey: string, sortKey?: string } => {
  if (indexName) {
    const index = config.indexes?.[indexName];

    if (!index) {
      throw new Error(`FakeDynamoDB has no index "${indexName}"`);
    }

    return index;
  }

  return {
    partitionKey: config.partitionKey,
    ...(config.sortKey && { sortKey: config.sortKey }),
  };
};

const itemKey = (
  item: DynamoDbItem,
  config: FakeTableConfig,
): string => JSON.stringify([
  item[config.partitionKey],
  config.sortKey ? item[config.sortKey] : undefined,
]);

const itemPrimaryKey = (
  item: DynamoDbItem,
  keys: { partitionKey: string, sortKey?: string },
): DynamoDbItem => ({
  [keys.partitionKey]: item[keys.partitionKey],
  ...(keys.sortKey && { [keys.sortKey]: item[keys.sortKey] }),
});

interface FakeS3Body {
  [Symbol.asyncIterator]: () => AsyncGenerator<Buffer>
  transformToByteArray: () => Promise<Uint8Array>
  transformToString: (encoding?: string) => Promise<string>
}

interface FakeS3Object {
  body: Buffer
  contentType?: string
  metadata?: Record<string, string>
}

class FakeDynamoDB {
  private readonly store = new Map<string, Map<string, DynamoDbItem>>();

  constructor(
    private readonly tables: Partial<Record<string, FakeTableConfig>> = {},
  ) {}

  items(tableName: string): DynamoDbItem[] {
    return this.table(tableName)
      .values()
      .map(item => cloneItem(item))
      .toArray();
  }

  reset(): void {
    this.store.clear();
  }

  send(
    command: DynamoDbCommand,
  ): Promise<Record<string, unknown>> {
    try {
      return Promise.resolve(this.dispatch(command));
    }
    catch (error) {
      return rejected(error);
    }
  }

  private dispatch(
    command: DynamoDbCommand,
  ): Record<string, unknown> {
    if (command instanceof PutCommand) {
      return this.put(command);
    }

    if (command instanceof GetCommand) {
      return this.get(command);
    }

    if (command instanceof QueryCommand) {
      return this.query(command);
    }

    if (command instanceof DeleteCommand) {
      return this.delete(command);
    }

    if (command instanceof UpdateCommand) {
      return this.update(command);
    }

    throw new Error("FakeDynamoDB received an unsupported command");
  }

  private config(tableName: string): FakeTableConfig {
    const config = this.tables[tableName];

    if (!config) {
      throw new Error(`FakeDynamoDB has no table config for "${tableName}"`);
    }

    return config;
  }

  private delete(command: DeleteCommand): Record<string, unknown> {
    const tableName = command.input.TableName ?? "";
    const key = command.input.Key;

    if (!key) {
      throw new Error("FakeDynamoDB DeleteCommand requires a Key");
    }

    const config = this.config(tableName);
    const table = this.table(tableName);
    const storageKey = itemKey(
      key,
      config,
    );

    assertCondition(
      command.input.ConditionExpression,
      table.get(storageKey),
      command.input.ExpressionAttributeNames,
    );
    table.delete(storageKey);

    return {};
  }

  private get(command: GetCommand): Record<string, unknown> {
    const tableName = command.input.TableName ?? "";
    const key = command.input.Key;

    if (!key) {
      throw new Error("FakeDynamoDB GetCommand requires a Key");
    }

    const item = this.table(tableName)
      .get(itemKey(
        key,
        this.config(tableName),
      ));

    return item ? { Item: cloneItem(item) } : {};
  }

  private put(command: PutCommand): Record<string, unknown> {
    const tableName = command.input.TableName ?? "";
    const item = command.input.Item;

    if (!item) {
      throw new Error("FakeDynamoDB PutCommand requires an Item");
    }

    const config = this.config(tableName);
    const table = this.table(tableName);
    const key = itemKey(
      item,
      config,
    );

    assertCondition(
      command.input.ConditionExpression,
      table.get(key),
      command.input.ExpressionAttributeNames,
    );
    table.set(
      key,
      cloneItem(item),
    );

    return {};
  }

  private query(command: QueryCommand): Record<string, unknown> {
    const tableName = command.input.TableName ?? "";
    const config = this.config(tableName);
    const keys = keyAttributesFor(
      config,
      command.input.IndexName,
    );
    const expression = command.input.KeyConditionExpression ?? "";
    const values = command.input.ExpressionAttributeValues as
      Record<string, unknown> | undefined;
    const names = command.input.ExpressionAttributeNames;
    const equality = /(#?[A-Za-z0-9_]+)\s*=\s*(:\w+)/u.exec(expression);

    if (!equality) {
      throw new Error("FakeDynamoDB Query requires an equality key condition");
    }

    const partitionAttribute = resolveAttributeName(
      equality[1],
      names,
    );
    const partitionValue = values?.[equality[2]];
    // eslint-disable-next-line @stylistic/max-len -- single grammar token
    const sortCondition = /\bAND\s+(#?[A-Za-z0-9_]+)\s*(<=|>=|<|>|=)\s*(:\w+)/iu.exec(expression);
    const sortAttribute = sortCondition ?
      resolveAttributeName(
        sortCondition[1],
        names,
      ) :
      keys.sortKey;
    const sortValue = sortCondition ?
      values?.[sortCondition[3]] :
      undefined;

    const items = this.table(tableName)
      .values()
      .filter(item => item[partitionAttribute] === partitionValue)
      .filter((item) => {
        if (!sortCondition || !sortAttribute) {
          return true;
        }

        const comparison = compareValues(
          item[sortAttribute],
          sortValue,
        );

        switch (sortCondition[2]) {
          case "<": {
            return comparison < 0;
          }
          case "<=": {
            return comparison <= 0;
          }
          case ">": {
            return comparison > 0;
          }
          case ">=": {
            return comparison >= 0;
          }
          default: {
            return comparison === 0;
          }
        }
      })
      .toArray()
      .sort((left, right) => sortAttribute ?
        compareValues(
          left[sortAttribute],
          right[sortAttribute],
        ) :
        0);

    if (command.input.ScanIndexForward === false) {
      items.reverse();
    }

    const startKey = command.input.ExclusiveStartKey;
    let startIndex = -1;

    if (startKey) {
      const primaryKeys = keyAttributesFor(config);
      const requiredKeys = [...new Set([
        primaryKeys.partitionKey,
        ...(primaryKeys.sortKey ? [primaryKeys.sortKey] : []),
        keys.partitionKey,
        ...(keys.sortKey ? [keys.sortKey] : []),
      ])];
      const invalidKey = requiredKeys.some(key =>
        typeof startKey[key] !== "string") ||
        Object.keys(startKey)
          .some(key => !requiredKeys.includes(key)) ||
          startKey[keys.partitionKey] !== partitionValue;

      if (invalidKey) {
        throw createNamedError(
          "ValidationException",
          "The provided starting key is invalid.",
        );
      }

      startIndex = items.findIndex(item =>
        item[keys.partitionKey] === startKey[keys.partitionKey] &&
        (keys.sortKey === undefined ||
          item[keys.sortKey] === startKey[keys.sortKey]));
    }
    const available = startIndex >= 0 ?
      items.slice(startIndex + 1) :
      items;
    const limit = command.input.Limit ?? available.length;
    const page = available.slice(
      0,
      limit,
    );
    const lastItem = page.at(-1);

    return {
      Items: page.map(item => cloneItem(item)),
      ...(page.length < available.length && lastItem && {
        LastEvaluatedKey: {
          ...itemPrimaryKey(
            lastItem,
            config,
          ),
          ...itemPrimaryKey(
            lastItem,
            keys,
          ),
        },
      }),
    };
  }

  private table(tableName: string): Map<string, DynamoDbItem> {
    const existing = this.store.get(tableName);

    if (existing) {
      return existing;
    }

    const created = new Map<string, DynamoDbItem>();

    this.store.set(
      tableName,
      created,
    );

    return created;
  }

  private update(command: UpdateCommand): Record<string, unknown> {
    const tableName = command.input.TableName ?? "";
    const key = command.input.Key;

    if (!key) {
      throw new Error("FakeDynamoDB UpdateCommand requires a Key");
    }

    const config = this.config(tableName);
    const table = this.table(tableName);
    const storageKey = itemKey(
      key,
      config,
    );
    const existing = table.get(storageKey);

    assertCondition(
      command.input.ConditionExpression,
      existing,
      command.input.ExpressionAttributeNames,
    );

    const item = cloneItem(existing ?? key);

    if (command.input.UpdateExpression) {
      applyUpdateExpression(
        item,
        command.input.UpdateExpression,
        command.input.ExpressionAttributeNames,
        command.input.ExpressionAttributeValues as
          Record<string, unknown> | undefined,
      );
    }

    table.set(
      storageKey,
      item,
    );

    return {};
  }
}

const createS3Body = (buffer: Buffer): FakeS3Body => ({
  [Symbol.asyncIterator]: async function* iterator() {
    await Promise.resolve();
    yield buffer;
  },
  transformToByteArray: () => Promise.resolve(new Uint8Array(buffer)),
  transformToString: (encoding?: string) => Promise.resolve(buffer.toString(
    encoding === "base64" ? "base64" : "utf8",
  )),
});

class FakeS3 {
  readonly presigned: GetObjectCommand[] = [];
  private readonly buckets = new Map<string, Map<string, FakeS3Object>>();

  constructor(
    private readonly options: {
      buckets?: string[]
      presignUrl?: (command: GetObjectCommand) => string
    } = {},
  ) {
    for (const bucket of options.buckets ?? []) {
      this.buckets.set(
        bucket,
        new Map(),
      );
    }
  }

  keys(bucket: string): string[] {
    return this.bucket(bucket)
      .keys()
      .toArray();
  }

  object(
    bucket: string,
    key: string,
  ): FakeS3Object | undefined {
    return this.bucket(bucket)
      .get(key);
  }

  presignUrl(command: GetObjectCommand): string {
    this.presigned.push(command);

    if (this.options.presignUrl) {
      return this.options.presignUrl(command);
    }

    const bucket = command.input.Bucket ?? "";
    const key = command.input.Key ?? "";
    const params = new URLSearchParams();

    if (command.input.ResponseContentDisposition) {
      if (!PRINTABLE_ASCII.test(command.input.ResponseContentDisposition)) {
        throw new TypeError(
          "FakeS3 ResponseContentDisposition must be printable ASCII",
        );
      }

      params.set(
        "response-content-disposition",
        command.input.ResponseContentDisposition,
      );
    }

    if (command.input.ResponseContentType) {
      params.set(
        "response-content-type",
        command.input.ResponseContentType,
      );
    }

    const query = params.toString();

    return `https://fake-s3.local/${bucket}/${encodeURIComponent(key)}${query ?
      `?${query}` :
      ""}`;
  }

  reset(): void {
    for (const bucket of this.buckets.values()) {
      bucket.clear();
    }

    this.presigned.length = 0;
  }

  send(
    command:
      | DeleteObjectCommand |
      DeleteObjectsCommand |
      GetObjectCommand |
      PutObjectCommand,
  ): Promise<Record<string, unknown>> {
    try {
      return Promise.resolve(this.dispatch(command));
    }
    catch (error) {
      return rejected(error);
    }
  }

  private dispatch(
    command:
      | DeleteObjectCommand |
      DeleteObjectsCommand |
      GetObjectCommand |
      PutObjectCommand,
  ): Record<string, unknown> {
    if (command instanceof PutObjectCommand) {
      return this.put(command);
    }

    if (command instanceof GetObjectCommand) {
      return this.get(command);
    }

    if (command instanceof DeleteObjectCommand) {
      return this.delete(command);
    }

    if (command instanceof DeleteObjectsCommand) {
      return this.deleteMany(command);
    }

    throw new Error("FakeS3 received an unsupported command");
  }

  private bucket(name: string): Map<string, FakeS3Object> {
    const existing = this.buckets.get(name);

    if (existing) {
      return existing;
    }

    if (this.options.buckets && !this.options.buckets.includes(name)) {
      throw createNamedError(
        "NoSuchBucket",
        "The specified bucket does not exist.",
      );
    }

    const created = new Map<string, FakeS3Object>();

    this.buckets.set(
      name,
      created,
    );

    return created;
  }

  private delete(command: DeleteObjectCommand): Record<string, unknown> {
    this.bucket(command.input.Bucket ?? "")
      .delete(command.input.Key ?? "");

    return {};
  }

  private deleteMany(
    command: DeleteObjectsCommand,
  ): Record<string, unknown> {
    const bucket = this.bucket(command.input.Bucket ?? "");

    for (const object of command.input.Delete?.Objects ?? []) {
      if (object.Key) {
        bucket.delete(object.Key);
      }
    }

    return {};
  }

  private get(command: GetObjectCommand): Record<string, unknown> {
    const bucket = command.input.Bucket ?? "";
    const key = command.input.Key ?? "";
    const object = this.bucket(bucket)
      .get(key);

    if (!object) {
      throw createNamedError(
        "NoSuchKey",
        "The specified key does not exist.",
      );
    }

    return {
      Body: createS3Body(object.body),
      ContentLength: object.body.length,
      ContentType: object.contentType,
      Metadata: object.metadata,
    };
  }

  private put(command: PutObjectCommand): Record<string, unknown> {
    const bucket = command.input.Bucket ?? "";
    const key = command.input.Key ?? "";
    const body = command.input.Body;

    if (typeof body !== "string" && !(body instanceof Uint8Array)) {
      throw new TypeError("FakeS3 PutObjectCommand requires a Buffer or string Body");
    }

    for (const [
      name,
      value,
    ] of Object.entries(command.input.Metadata ?? {})) {
      if (!PRINTABLE_ASCII.test(value)) {
        throw new TypeError(
          `FakeS3 metadata ${name} contains non-ASCII characters`,
        );
      }
    }

    this.bucket(bucket)
      .set(
        key,
        {
          body: Buffer.from(body),
          contentType: command.input.ContentType,
          metadata: command.input.Metadata,
        },
      );

    return {};
  }
}

class FakeSES {
  readonly outbox: SendEmailCommand["input"][] = [];

  reset(): void {
    this.outbox.length = 0;
  }

  send(command: SendEmailCommand): Promise<Record<string, unknown>> {
    if (!(command instanceof SendEmailCommand)) {
      return Promise.reject(new TypeError("FakeSES received an unsupported command"));
    }

    this.outbox.push(structuredClone(command.input));

    return Promise.resolve({ MessageId: `fake-ses-${this.outbox.length}` });
  }
}

class FakeSNS {
  readonly published: PublishedSnsMessage[] = [];
  private readonly subscribers: ((
    message: PublishedSnsMessage,
  ) => Promise<void> | void)[] = [];

  reset(): void {
    this.published.length = 0;
  }

  async send(command: PublishCommand): Promise<Record<string, unknown>> {
    if (!(command instanceof PublishCommand)) {
      throw new TypeError("FakeSNS received an unsupported command");
    }

    const message: PublishedSnsMessage = {
      Message: command.input.Message ?? "",
      ...(command.input.Subject && { Subject: command.input.Subject }),
      TopicArn: command.input.TopicArn ?? "",
    };

    this.published.push(message);

    for (const subscriber of this.subscribers) {
      await subscriber(message);
    }

    return { MessageId: `fake-sns-${this.published.length}` };
  }

  subscribe(
    subscriber: (message: PublishedSnsMessage) => Promise<void> | void,
  ): void {
    this.subscribers.push(subscriber);
  }
}

const KMS_ALGORITHM = "aes-256-gcm";
const KMS_IV_LENGTH = 12;
const KMS_TAG_LENGTH = 16;
const KMS_MASTER_KEY = createHash("sha256")
  .update("fake-kms-master-key")
  .digest();

const kmsAad = (context: Record<string, string> = {}): Buffer =>
  Buffer.from(JSON.stringify(Object.entries(context)
    .sort(([left], [right]) => left.localeCompare(right))), "utf8");

const encryptKmsBlob = (
  plaintext: Buffer,
  context: Record<string, string> = {},
): Buffer => {
  const initializationVector = randomBytes(KMS_IV_LENGTH);
  const cipher = createCipheriv(
    KMS_ALGORITHM,
    KMS_MASTER_KEY,
    initializationVector,
  );

  cipher.setAAD(kmsAad(context));

  const encrypted = Buffer.concat([
    cipher.update(plaintext),
    cipher.final(),
  ]);

  return Buffer.concat([
    initializationVector,
    cipher.getAuthTag(),
    encrypted,
  ]);
};

const decryptKmsBlob = (
  blob: Buffer,
  context: Record<string, string> = {},
): Buffer => {
  const initializationVector = blob.subarray(
    0,
    KMS_IV_LENGTH,
  );
  const authenticationTag = blob.subarray(
    KMS_IV_LENGTH,
    KMS_IV_LENGTH + KMS_TAG_LENGTH,
  );
  const encrypted = blob.subarray(KMS_IV_LENGTH + KMS_TAG_LENGTH);
  const decipher = createDecipheriv(
    KMS_ALGORITHM,
    KMS_MASTER_KEY,
    initializationVector,
  );

  decipher.setAAD(kmsAad(context));
  decipher.setAuthTag(authenticationTag);

  return Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
};

class FakeKMS {
  readonly decryptedContexts: Record<string, string>[] = [];
  failNextDecrypt = false;

  encryptDataKey(
    plaintext: Buffer,
    context: Record<string, string> = {},
  ): Buffer {
    return encryptKmsBlob(
      plaintext,
      context,
    );
  }

  reset(): void {
    this.decryptedContexts.length = 0;
    this.failNextDecrypt = false;
  }

  send(
    command: DecryptCommand | GenerateDataKeyCommand,
  ): Promise<Record<string, unknown>> {
    try {
      return Promise.resolve(this.dispatch(command));
    }
    catch (error) {
      return rejected(error);
    }
  }

  private dispatch(
    command: DecryptCommand | GenerateDataKeyCommand,
  ): Record<string, unknown> {
    if (command instanceof GenerateDataKeyCommand) {
      const plaintext = randomBytes(32);

      return {
        CiphertextBlob: encryptKmsBlob(
          plaintext,
          command.input.EncryptionContext,
        ),
        Plaintext: plaintext,
      };
    }

    if (command instanceof DecryptCommand) {
      if (this.failNextDecrypt) {
        this.failNextDecrypt = false;

        throw createNamedError(
          "AccessDeniedException",
          "User is not authorized.",
        );
      }

      this.decryptedContexts.push(command.input.EncryptionContext ?? {});

      return {
        Plaintext: decryptKmsBlob(
          Buffer.from(
            command.input.CiphertextBlob ?? [],
          ),
          command.input.EncryptionContext,
        ),
      };
    }

    throw new Error("FakeKMS received an unsupported command");
  }
}

const createTestAwsEnvironment = (
  options: TestAwsEnvironmentOptions = {},
) => {
  const ddb = new FakeDynamoDB(options.tables);
  const s3 = new FakeS3({
    buckets: options.buckets,
    presignUrl: options.presignUrl,
  });
  const sns = new FakeSNS();
  const ses = new FakeSES();
  const kms = new FakeKMS();

  if (options.kms?.failNextDecrypt) {
    kms.failNextDecrypt = true;
  }

  return {
    clients: {
      ddb: ddb as unknown as Pick<DynamoDBDocument, "send">,
      kms: kms as unknown as Pick<KMSClient, "send">,
      s3: s3 as unknown as Pick<S3Client, "send">,
      ses: ses as unknown as Pick<SESv2Client, "send">,
      sns: sns as unknown as Pick<SNSClient, "send">,
    },
    ddb,
    kms,
    reset: () => {
      ddb.reset();
      kms.reset();
      s3.reset();
      ses.reset();
      sns.reset();
    },
    s3,
    ses,
    sns,
  };
};

export {
  createTestAwsEnvironment,
  type DynamoDbItem,
  FakeDynamoDB,
  FakeKMS,
  FakeS3,
  type FakeS3Object,
  FakeSES,
  FakeSNS,
  type FakeTableConfig,
  type PublishedSnsMessage,
  type TestAwsEnvironmentOptions,
};
