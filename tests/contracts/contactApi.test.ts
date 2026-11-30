import { describe, expect, it } from "vitest";

import {
  VALIDATION_ERROR_PREFIX as apiValidationPrefix,
  VALIDATION_ERROR_PREFIX_LENGTH as apiValidationPrefixLength,
} from "../../api/src/constants/validation";
import {
  VALIDATION_ERROR_PREFIX as cdkValidationPrefix,
  VALIDATION_ERROR_PREFIX_LENGTH as cdkValidationPrefixLength,
} from "../../cdk/lib/constants/contactApi";

describe(
  "contact API contract parity",
  () => {
    it(
      "keeps the validation error transport prefix aligned",
      () => {
        expect(apiValidationPrefix)
          .toBe(cdkValidationPrefix);
        expect(apiValidationPrefixLength)
          .toBe(cdkValidationPrefixLength);
        expect(apiValidationPrefixLength)
          .toBe(apiValidationPrefix.length);
      },
    );
  },
);
