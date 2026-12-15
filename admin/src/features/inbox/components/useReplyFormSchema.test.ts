import { MAX_REPLY_LENGTH } from "@mileszko-landing-page/admin-contract";
import { describe, expect, it } from "vitest";

import {
  buildReplyFormSchema,
  resolveReplyMaxLength,
} from "./useReplyFormSchema";

const translate = (
  key: string,
  options?: { maxLength: number },
) => options === undefined ?
  key :
  `${key}:${options.maxLength}`;

const schema = buildReplyFormSchema(translate);

describe(
  "buildReplyFormSchema",
  () => {
    it(
      "asks for text when the reply is blank",
      () => {
        const result = schema.safeParse({ text: " ".repeat(3) });

        expect(result.success)
          .toBe(false);

        if (result.success) {
          return;
        }

        expect(result.error.issues[0]?.message)
          .toBe("message:replyEmpty");
      },
    );

    it(
      "uses the reply-length error when the text is too long",
      () => {
        const result = schema.safeParse({
          text: "a".repeat(MAX_REPLY_LENGTH + 1),
        });

        expect(result.success)
          .toBe(false);

        if (result.success) {
          return;
        }

        expect(result.error.issues[0]?.message)
          .toBe(`errors:REPLY_INVALID:${MAX_REPLY_LENGTH}`);
      },
    );

    it(
      "trims a reply that fits",
      () => {
        expect(schema.parse({ text: "  hello  " }))
          .toEqual({ text: "hello" });
      },
    );

    it(
      "uses a custom maximum reply length",
      () => {
        const customSchema = buildReplyFormSchema(
          translate,
          5,
        );
        const result = customSchema.safeParse({ text: "a".repeat(6) });

        expect(customSchema.safeParse({ text: "a".repeat(5) }).success)
          .toBe(true);
        expect(result.success)
          .toBe(false);

        if (result.success) {
          return;
        }

        expect(result.error.issues[0]?.message)
          .toBe("errors:REPLY_INVALID:5");
      },
    );
  },
);

describe(
  "resolveReplyMaxLength",
  () => {
    it(
      "accepts positive safe integers and falls back otherwise",
      () => {
        expect(resolveReplyMaxLength(50_000))
          .toBe(50_000);
        expect(resolveReplyMaxLength(undefined))
          .toBe(MAX_REPLY_LENGTH);
        expect(resolveReplyMaxLength(0))
          .toBe(MAX_REPLY_LENGTH);
        expect(resolveReplyMaxLength(-1))
          .toBe(MAX_REPLY_LENGTH);
        expect(resolveReplyMaxLength(2.5))
          .toBe(MAX_REPLY_LENGTH);
        expect(resolveReplyMaxLength(Number.MAX_SAFE_INTEGER + 1))
          .toBe(MAX_REPLY_LENGTH);
      },
    );
  },
);
