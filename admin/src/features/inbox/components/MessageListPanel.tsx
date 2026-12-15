import { Button } from "@mileszko-landing-page/ui";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import { type DirectionFilter } from "../directionFilter";
import { DirectionFilterControl } from "./DirectionFilterControl";
import { MessageListItem, type MessageSummary } from "./MessageListItem";
import { StatusMessage } from "./StatusMessage";

interface MessageListPanelProps {
  direction: DirectionFilter
  errorMessage: string | undefined
  hasNextPage: boolean
  isFetching: boolean
  isLoadingMore: boolean
  isPlaceholderData: boolean
  messages: MessageSummary[]
  onDirectionChange: (direction: DirectionFilter) => void
  onLoadMore: () => void
  onRefresh: () => void
  onSelect: (messageId: string) => void
  selectedMessageId: string | undefined
}

const MessageListPanel = ({
  direction,
  errorMessage,
  hasNextPage,
  isFetching,
  isLoadingMore,
  isPlaceholderData,
  messages,
  onDirectionChange,
  onLoadMore,
  onRefresh,
  onSelect,
  selectedMessageId,
}: MessageListPanelProps): JSX.Element => {
  const { t } = useTranslation();
  let statusText = "";

  if (isFetching) {
    statusText = t("common:loading");
  }
  else if (errorMessage !== undefined) {
    statusText = errorMessage;
  }
  else if (messages.length === 0) {
    statusText = t("inbox:noMessages");
  }

  return (
    <section
      aria-labelledby="messages-heading"
      className="
        min-w-0 rounded-sm border border-border bg-surface
        p-5 shadow-xs
      "
    >
      <div className="flex items-center justify-between gap-3">
        <h1
          className="text-h4 font-semibold"
          id="messages-heading"
        >
          {t("inbox:messagesHeading")}
        </h1>
        <Button
          onClick={onRefresh}
          size="sm"
          type="button"
          variant="cta-primary"
        >
          {t("inbox:refresh")}
        </Button>
      </div>
      <DirectionFilterControl
        direction={direction}
        onChange={onDirectionChange}
      />
      <StatusMessage testId="list-status">
        {statusText}
      </StatusMessage>
      <ul
        className="
          mt-4 flex list-none flex-col gap-2
          p-0
        "
        data-testid="message-list"
      >
        {
          messages.map(message => (
            <MessageListItem
              isSelected={message.MessageId === selectedMessageId}
              key={message.MessageId}
              message={message}
              onSelect={onSelect}
            />
          ))
        }
      </ul>
      {
        hasNextPage && !isPlaceholderData && (
          <Button
            className="mt-4 w-full"
            disabled={isFetching}
            isLoading={isLoadingMore}
            onClick={onLoadMore}
            type="button"
            variant="cta-secondary"
          >
            {t("inbox:loadMore")}
          </Button>
        )
      }
    </section>
  );
};

export { MessageListPanel };
