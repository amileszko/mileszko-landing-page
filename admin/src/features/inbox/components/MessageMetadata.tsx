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
      className="my-4 grid grid-cols-[max-content_1fr] gap-2"
      data-testid="message-metadata"
    >
      {
        fields.map(field => (
          <Fragment key={field.label}>
            <dt
              className="font-mono text-xs tracking-wider text-ink-muted uppercase"
            >
              {field.label}
            </dt>
            <dd className="m-0 wrap-anywhere">
              {field.value}
            </dd>
          </Fragment>
        ))
      }
    </dl>
  );
};

export { MessageMetadata };
