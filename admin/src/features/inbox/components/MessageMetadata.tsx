import { Fragment, type JSX } from "react";
import { useTranslation } from "react-i18next";

import {
  buildMessageMetadataFields,
  type InboxMessage,
  type MessageCopy,
} from "../messageMetadata";

interface MessageMetadataProps {
  message: InboxMessage
}

const MessageMetadata = ({
  message,
}: MessageMetadataProps): JSX.Element => {
  const { t } = useTranslation();
  const translate: MessageCopy = (
    key,
    options,
  ) => options === undefined ?
    t(key) :
    t(
      key,
      options,
    );
  const fields = buildMessageMetadataFields(
    message,
    translate,
  );

  return (
    <dl
      className="
        my-3 grid grid-cols-1 gap-x-4 gap-y-1.5
        rounded-sm border border-border bg-canvas/60 px-3.5
        py-2.5 text-sm
        sm:grid-cols-[max-content_1fr]
      "
      data-testid="message-metadata"
    >
      {
        fields.map((field) => {
          const isQuarantineField = field.label === t("message:quarantineLabel");

          return (
            <Fragment key={field.label}>
              <dt
                className={
                  isQuarantineField ?
                    `
                      font-mono text-xs font-semibold tracking-wider text-error-700
                      uppercase
                    ` :
                    "font-mono text-xs tracking-wider text-ink-muted uppercase"
                }
              >
                {field.label}
              </dt>
              <dd
                className={
                  isQuarantineField ?
                    "m-0 font-medium wrap-anywhere text-error-700" :
                    "m-0 wrap-anywhere text-ink"
                }
              >
                {field.value}
              </dd>
            </Fragment>
          );
        })
      }
    </dl>
  );
};

export { MessageMetadata };
