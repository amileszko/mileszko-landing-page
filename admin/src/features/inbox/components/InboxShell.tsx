import { type JSX, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { LoadingStatus } from "../../../components/LoadingStatus";
import {
  flattenUniqueMessages,
  useMessagesQuery,
} from "../api/useMessagesQuery";
import {
  buildDirectionPath,
  type DirectionFilter,
  readDirectionFilter,
} from "../directionFilter";
import { buildMessagePath, readMessageId } from "../messageSelection";
import {
  filterThreads,
  findThreadForMessage,
  groupMessagesIntoThreads,
} from "../messageThreads";
import { MessageDetailPanel } from "./MessageDetailPanel";
import { MessageListPanel } from "./MessageListPanel";
import { TopBar } from "./TopBar";

const scrollIntoViewIfCompact = (element: HTMLElement | null): void => {
  if (!element || globalThis.innerWidth >= 768) {
    return;
  }

  const prefersReducedMotion = globalThis.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  element.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start",
  });
};

const scrollToTop = (): void => {
  const prefersReducedMotion = globalThis.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  globalThis.scrollTo({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    top: 0,
  });
};

const InboxShell = (): JSX.Element => {
  const { t } = useTranslation();
  const [
    selectedMessageId,
    setSelectedMessageId,
  ] = useState<string | undefined>(() =>
    readMessageId(location.href));
  const selectedMessageIdRef = useRef(selectedMessageId);
  const detailPanelRef = useRef<HTMLElement | null>(null);
  const selectMessage = (messageId: string | undefined) => {
    selectedMessageIdRef.current = messageId;
    setSelectedMessageId(messageId);
  };
  const [
    showDeletedNotice,
    setShowDeletedNotice,
  ] = useState(false);
  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");
  const [
    direction,
    setDirection,
  ] = useState<DirectionFilter>(() =>
    readDirectionFilter(location.href));
  const messagesQuery = useMessagesQuery(direction);
  const messages = useMemo(
    () => flattenUniqueMessages(messagesQuery.data?.pages ?? []),
    [messagesQuery.data?.pages],
  );
  const allThreads = useMemo(
    () => groupMessagesIntoThreads(messages),
    [messages],
  );
  const visibleThreads = useMemo(
    () => filterThreads(allThreads, searchQuery),
    [
      allThreads,
      searchQuery,
    ],
  );
  const selectedThread = useMemo(
    () => findThreadForMessage(allThreads, selectedMessageId),
    [
      allThreads,
      selectedMessageId,
    ],
  );
  const handleDirectionChange = (nextDirection: DirectionFilter) => {
    setDirection(nextDirection);
    history.replaceState(
      {},
      "",
      buildDirectionPath(location.href, nextDirection),
    );
  };
  const handleSelectMessage = (messageId: string) => {
    setShowDeletedNotice(false);
    selectMessage(messageId);
    history.replaceState(
      {},
      "",
      buildMessagePath(location.href, messageId),
    );
    scrollIntoViewIfCompact(detailPanelRef.current);
  };
  const handleDeletedMessage = (deletedMessageId: string) => {
    if (selectedMessageIdRef.current !== deletedMessageId) {
      return;
    }

    setShowDeletedNotice(true);
    selectMessage(undefined);
    history.replaceState(
      {},
      "",
      buildMessagePath(location.href, undefined),
    );
  };

  if (messagesQuery.isPending) {
    return <LoadingStatus message={t("common:loading")} />;
  }

  const errorMessage = messagesQuery.isError ?
    messagesQuery.error.message :
    undefined;

  return (
    <div className="
      flex min-h-dvh flex-col bg-canvas
      md:h-dvh md:overflow-hidden
    "
    >
      <TopBar />
      <main
        className="
          mx-auto grid w-full max-w-[1600px] flex-1
          gap-4 p-3
          md:min-h-0 md:grid-cols-[minmax(320px,390px)_minmax(0,1fr)] md:gap-5 md:overflow-hidden md:p-5
        "
      >
        <MessageListPanel
          direction={direction}
          errorMessage={errorMessage}
          hasNextPage={messagesQuery.hasNextPage}
          isFetching={messagesQuery.isFetching}
          isLoadingMore={messagesQuery.isFetchingNextPage}
          isPlaceholderData={messagesQuery.isPlaceholderData}
          onDirectionChange={handleDirectionChange}
          onLoadMore={
            () => {
              if (
                !messagesQuery.isPlaceholderData &&
                !messagesQuery.isFetching
              ) {
                void messagesQuery.fetchNextPage();
              }
            }
          }
          onRefresh={
            () => {
              void messagesQuery.refetch();
            }
          }
          onSearchChange={setSearchQuery}
          onSelect={handleSelectMessage}
          searchQuery={searchQuery}
          selectedMessageId={selectedMessageId}
          threads={visibleThreads}
          totalThreadCount={allThreads.length}
        />
        <MessageDetailPanel
          key={selectedThread?.id ?? selectedMessageId ?? "none"}
          messageId={selectedMessageId}
          onBackToList={scrollToTop}
          onDeleted={handleDeletedMessage}
          panelRef={detailPanelRef}
          showDeletedNotice={showDeletedNotice}
          thread={selectedThread}
        />
      </main>
    </div>
  );
};

export { InboxShell };
