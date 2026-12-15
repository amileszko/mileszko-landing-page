const CODE_VERIFIER_BYTE_LENGTH = 64;

const encodeBase64Url = (bytes: Uint8Array): string =>
  btoa(String.fromCodePoint(...bytes))
    .replaceAll(
      "+",
      "-",
    )
    .replaceAll(
      "/",
      "_",
    )
    .replaceAll(
      "=",
      "",
    );

const createRandomToken = (): string => {
  const bytes = new Uint8Array(CODE_VERIFIER_BYTE_LENGTH);

  crypto.getRandomValues(bytes);

  return encodeBase64Url(bytes);
};

const createCodeChallenge = async (
  codeVerifier: string,
): Promise<string> => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder()
      .encode(codeVerifier),
  );

  return encodeBase64Url(new Uint8Array(digest));
};

export { createCodeChallenge, createRandomToken, encodeBase64Url };
