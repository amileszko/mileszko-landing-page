import { cn } from "@mileszko-landing-page/ui/classNames";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import { formatDate } from "../formatDate";
import { type MessageSummary, type MessageThread } from "../messageThreads";

interface MessageListItemProps {
  isSelected: boolean
  onSelect: (messageId: string) => void
  thread: MessageThread
}

const messageRowClassName = `
  w-full cursor-pointer rounded-sm border border-border bg-surface-muted
  p-3 text-left break-words transition-colors
  hover:border-brand hover:bg-surface
  focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
  focus-visible:outline-brand
`;

const selectedMessageRowClassName = `
  border-brand bg-brand-soft
  shadow-[inset_3px_0_0_var(--color-brand)]
  hover:bg-brand-soft
`;

const MessageListItem = ({
  isSelected,
  onSelect,
  thread,
}: MessageListItemProps): JSX.Element => {
  const { t } = useTranslation();
  const subject = thread.subject === "" ?
    t("inbox:noSubject") :
    thread.subject;
  const directionBadge = thread.hasInbound && thread.hasOutbound ?
    t("inbox:repliedBadge") :
    (thread.hasInbound ?
      t("message:direction.inbound") :
      t("message:direction.outbound"));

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
            onSelect(thread.primaryMessageId);
          }
        }
        type="button"
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-xs font-medium text-ink-secondary">
            {thread.participant}
          </span>
          <time
            className="shrink-0 font-mono text-[11px] text-ink-muted"
            dateTime={thread.latestReceivedAt}
          >
            {formatDate(thread.latestReceivedAt)}
          </time>
        </div>
        <strong
          className="
            mt-1 block text-sm leading-snug font-semibold
            text-ink
          "
          data-testid="message-subject"
        >
          {subject}
        </strong>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span
            className={
              cn(
                `
                  inline-flex items-center rounded-sm border px-1.5
                  py-0.5 font-mono text-[11px] font-medium
                `,
                thread.hasInbound && thread.hasOutbound ?
                  "border-brand-border bg-brand-soft text-brand" :
                  "border-border bg-surface text-ink-secondary",
              )
            }
          >
            {directionBadge}
          </span>
          {
            thread.messages.length > 1 && (
              <span
                className="
                  inline-flex items-center rounded-sm border border-border-strong
                  bg-canvas px-1.5 py-0.5 font-mono text-[11px]
                  font-semibold text-ink
                "
                data-testid="thread-count-badge"
              >
                {t("inbox:messageCount", { count: thread.messages.length })}
              </span>
            )
          }
          {
            thread.isContactForm && (
              <span
                className="
                  inline-flex items-center rounded-sm border border-border
                  bg-surface px-1.5 py-0.5 font-mono text-[11px]
                  text-ink-muted
                "
              >
                {t("inbox:contactFormBadge")}
              </span>
            )
          }
          {
            thread.hasQuarantined && (
              <span
                className="
                  inline-flex items-center rounded-sm border border-error-200
                  bg-error-50 px-1.5 py-0.5 font-mono text-[11px]
                  font-semibold text-error-700
                "
              >
                {t("inbox:quarantinedLabel")}
              </span>
            )
          }
        </div>
      </button>
    </li>
  );
};

export { MessageListItem, type MessageSummary };
