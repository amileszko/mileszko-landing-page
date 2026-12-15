import { createDecipheriv } from "node:crypto";

const AES_GCM_ALGORITHM = "AES/GCM/NoPadding";
const AES_GCM_CIPHER = "aes-256-gcm";
const AES_GCM_KEY_LENGTH = 32;
const AES_GCM_TAG_LENGTH_BITS = 128;
const ENCRYPTED_KEY_METADATA = "x-amz-key-v2";
const ENCRYPTION_ALGORITHM_METADATA = "x-amz-cek-alg";
const INITIALIZATION_VECTOR_METADATA = "x-amz-iv";
const MATERIAL_DESCRIPTION_METADATA = "x-amz-matdesc";
const TAG_LENGTH_METADATA = "x-amz-tag-len";

type ObjectMetadata = Record<string, string | undefined>;

interface SesEmailDecryption {
  decryptDataKey: (
    ciphertext: Buffer,
    encryptionContext: Record<string, string>,
  ) => Promise<Buffer>
}

const decryptSesEmail = async (
  body: Buffer,
  metadata: ObjectMetadata,
  { decryptDataKey }: SesEmailDecryption,
): Promise<Buffer> => {
  const algorithm = metadata[ENCRYPTION_ALGORITHM_METADATA];

  if (!algorithm) {
    return body;
  }

  if (algorithm !== AES_GCM_ALGORITHM) {
    throw new Error(`Unsupported SES email encryption: ${algorithm}`);
  }

  const encryptedKey = metadata[ENCRYPTED_KEY_METADATA];
  const initializationVector =
    metadata[INITIALIZATION_VECTOR_METADATA];
  const materialDescription =
    metadata[MATERIAL_DESCRIPTION_METADATA];

  if (!encryptedKey || !initializationVector || !materialDescription) {
    throw new Error("SES email encryption metadata is incomplete.");
  }

  let parsedContext: unknown;

  try {
    parsedContext = JSON.parse(materialDescription);
  }
  catch {
    throw new Error("SES email material description is not valid JSON.");
  }

  if (
    !parsedContext ||
    typeof parsedContext !== "object" ||
    Array.isArray(parsedContext) ||
    Object.values(parsedContext)
      .some(value => typeof value !== "string")
  ) {
    throw new Error("SES email material description is invalid.");
  }

  const encryptionContext = parsedContext as Record<string, string>;
  const dataKey = await decryptDataKey(
    Buffer.from(
      encryptedKey,
      "base64",
    ),
    encryptionContext,
  );

  if (dataKey.length !== AES_GCM_KEY_LENGTH) {
    throw new Error("SES email data key has an unexpected length.");
  }

  const tagLength = Number(
    metadata[TAG_LENGTH_METADATA] ?? AES_GCM_TAG_LENGTH_BITS,
  ) / 8;

  if (
    !Number.isSafeInteger(tagLength) ||
    tagLength < 12 ||
    tagLength > 16 ||
    tagLength >= body.length
  ) {
    throw new Error("SES email authentication tag is invalid.");
  }

  const authenticationTag = body.subarray(body.length - tagLength);
  const encryptedBody = body.subarray(0, body.length - tagLength);
  const decipher = createDecipheriv(
    AES_GCM_CIPHER,
    dataKey,
    Buffer.from(
      initializationVector,
      "base64",
    ),
  );

  decipher.setAuthTag(authenticationTag);

  return Buffer.concat([
    decipher.update(encryptedBody),
    decipher.final(),
  ]);
};

export { decryptSesEmail, type ObjectMetadata, type SesEmailDecryption };
