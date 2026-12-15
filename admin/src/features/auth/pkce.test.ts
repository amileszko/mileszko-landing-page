import { describe, expect, it } from "vitest";

import {
  createCodeChallenge,
  createRandomToken,
  encodeBase64Url,
} from "./pkce";

const RFC_7636_VERIFIER = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const RFC_7636_CHALLENGE = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

describe(
  "encodeBase64Url",
  () => {
    it(
      "uses base64url without padding",
      () => {
        expect(encodeBase64Url(new Uint8Array([
          0xFB,
          0xFF,
          0xBF,
          0x00,
        ])))
          .toBe("-_-_AA");
      },
    );
  },
);

describe(
  "createCodeChallenge",
  () => {
    it(
      "matches the RFC 7636 appendix B vector",
      async () => {
        await expect(createCodeChallenge(RFC_7636_VERIFIER))
          .resolves
          .toBe(RFC_7636_CHALLENGE);
      },
    );
  },
);

describe(
  "createRandomToken",
  () => {
    it(
      "returns a unique 86-character base64url token",
      () => {
        const firstToken = createRandomToken();
        const secondToken = createRandomToken();

        expect(firstToken)
          .toHaveLength(86);
        expect(firstToken)
          .toMatch(/^[\w-]+$/);
        expect(secondToken)
          .not
          .toBe(firstToken);
      },
    );
  },
);
