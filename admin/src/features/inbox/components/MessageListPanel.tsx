import { Button, Input } from "@mileszko-landing-page/ui";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import { type DirectionFilter } from "../directionFilter";
import { type MessageThread } from "../messageThreads";
import { DirectionFilterControl } from "./DirectionFilterControl";
import { MessageListItem } from "./MessageListItem";
import { StatusMessage } from "./StatusMessage";

interface MessageListPanelProps {
  direction: DirectionFilter
  errorMessage: string | undefined
  hasNextPage: boolean
  isFetching: boolean
  isLoadingMore: boolean
  isPlaceholderData: boolean
  onDirectionChange: (direction: DirectionFilter) => void
  onLoadMore: () => void
  onRefresh: () => void
  onSearchChange: (query: string) => void
  onSelect: (messageId: string) => void
  searchQuery: string
  selectedMessageId: string | undefined
  threads: MessageThread[]
  totalThreadCount: number
}

const MessageListPanel = ({
  direction,
  errorMessage,
  hasNextPage,
  isFetching,
  isLoadingMore,
  isPlaceholderData,
  onDirectionChange,
  onLoadMore,
  onRefresh,
  onSearchChange,
  onSelect,
  searchQuery,
  selectedMessageId,
  threads,
  totalThreadCount,
}: MessageListPanelProps): JSX.Element => {
  const { t } = useTranslation();
  let statusText = "";
  let statusTone: "default" | "error" = "default";

  if (isFetching) {
    statusText = t("common:loading");
  }
  else if (errorMessage !== undefined) {
    statusText = errorMessage;
    statusTone = "error";
  }
  else if (totalThreadCount === 0) {
    statusText = t("inbox:noMessages");
  }
  else if (threads.length === 0) {
    statusText = t("inbox:noSearchResults");
  }

  return (
    <section
      aria-labelledby="messages-heading"
      className="
        flex min-w-0 flex-col rounded-sm border
        border-border bg-surface shadow-xs
        md:min-h-0 md:overflow-hidden
      "
    >
      <div className="shrink-0 border-b border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <h1
              className="truncate text-h4 font-semibold text-ink"
              id="messages-heading"
            >
              {t("inbox:messagesHeading")}
            </h1>
            {
              totalThreadCount > 0 && (
                <span
                  className="
                    inline-flex items-center rounded-sm border border-border
                    bg-canvas px-1.5 py-0.5 font-mono text-xs
                    font-medium text-ink-secondary
                  "
                >
                  {totalThreadCount}
                </span>
              )
            }
          </div>
          <Button
            disabled={isFetching}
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
        <div className="mt-3 flex items-center gap-2">
          <Input
            aria-label={t("inbox:searchLabel")}
            className="h-9 text-xs"
            onChange={
              (event) => {
                onSearchChange(event.target.value);
              }
            }
            placeholder={t("inbox:searchPlaceholder")}
            type="search"
            value={searchQuery}
          />
          {
            searchQuery.trim() !== "" && (
              <Button
                aria-label={t("inbox:searchClear")}
                onClick={
                  () => {
                    onSearchChange("");
                  }
                }
                size="sm"
                type="button"
                variant="cta-secondary"
              >
                ×
              </Button>
            )
          }
        </div>
      </div>

      <div className="
        flex-1 p-4
        md:overflow-y-auto
      "
      >
        <StatusMessage
          className={statusText ? "mb-3" : undefined}
          testId="list-status"
          tone={statusTone}
        >
          {statusText}
        </StatusMessage>
        <ul
          className="flex list-none flex-col gap-2 p-0"
          data-testid="message-list"
        >
          {
            threads.map(thread => (
              <MessageListItem
                isSelected={
                  selectedMessageId !== undefined &&
                  thread.messageIds.includes(selectedMessageId)
                }
                key={thread.id}
                onSelect={onSelect}
                thread={thread}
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
      </div>
    </section>
  );
};

export { MessageListPanel };
