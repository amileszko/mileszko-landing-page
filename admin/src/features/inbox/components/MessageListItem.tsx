import {
  type adminMessageSummarySchema,
} from "@mileszko-landing-page/admin-contract";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { type z } from "zod";

import { formatDate } from "../formatDate";

interface MessageListItemProps {
  isSelected: boolean
  message: MessageSummary
  onSelect: (messageId: string) => void
}

type MessageSummary = z.output<typeof adminMessageSummarySchema>;

const messageRowClassName = `
  w-full cursor-pointer rounded-sm border border-border bg-surface-muted
  p-3 text-left break-words transition-colors
  hover:border-brand
  focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
  focus-visible:outline-brand
`;

const selectedMessageRowClassName = `
  border-brand bg-brand-soft
  shadow-[inset_3px_0_0_var(--color-brand)]
`;

const MessageListItem = ({
  isSelected,
  message,
  onSelect,
}: MessageListItemProps): JSX.Element => {
  const { t } = useTranslation();
  const subject = message.Subject === "" ?
    t("inbox:noSubject") :
    message.Subject;

  return (
    <li>
      <button
        aria-current={isSelected ? "true" : "false"}
        className={
          cn(
            messageRowClassName,
            isSelected && selectedMessageRowClassName,
          )
        }
        onClick={
          () => {
            onSelect(message.MessageId);
          }
        }
        type="button"
      >
        <strong data-testid="message-subject">
          {subject}
        </strong>
        <small className="mt-1 block text-ink-muted">
          {formatDate(message.ReceivedAt)}
          {" · "}
          {message.From}
          {
            message.Quarantined && (
              <>
                {" · "}
                {t("inbox:quarantinedLabel")}
              </>
            )
          }
        </small>
      </button>
    </li>
  );
};

export { MessageListItem, type MessageSummary };
