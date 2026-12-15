import { MAX_REPLY_LENGTH } from "@mileszko-landing-page/admin-contract";
import { z } from "@mileszko-landing-page/admin-contract/zod";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

type ReplyCopy = (
  key: string,
  options?: { maxLength: number },
) => string;

const resolveReplyMaxLength = (maxReplyLength: number | undefined): number =>
  maxReplyLength !== undefined &&
  Number.isSafeInteger(maxReplyLength) &&
  maxReplyLength > 0 ?
    maxReplyLength :
    MAX_REPLY_LENGTH;

const buildReplyFormSchema = (
  translate: ReplyCopy,
  maxLength = MAX_REPLY_LENGTH,
) => z.object({
  text: z.string()
    .trim()
    .min(
      1,
      translate("message:replyEmpty"),
    )
    .max(
      maxLength,
      translate(
        "errors:REPLY_INVALID",
        { maxLength },
      ),
    ),
});

const useReplyFormSchema = (maxLength = MAX_REPLY_LENGTH) => {
  const { t } = useTranslation();

  return useMemo(
    () => buildReplyFormSchema(
      (
        key,
        options,
      ) => options === undefined ?
        t(key) :
        t(
          key,
          options,
        ),
      maxLength,
    ),
    [
      maxLength,
      t,
    ],
  );
};

export {
  buildReplyFormSchema,
  resolveReplyMaxLength,
  useReplyFormSchema,
};
