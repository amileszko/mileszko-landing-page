import { type JSX, useRef, useState } from "react";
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
import { MessageDetailPanel } from "./MessageDetailPanel";
import { MessageListPanel } from "./MessageListPanel";
import { TopBar } from "./TopBar";

const InboxShell = (): JSX.Element => {
  const { t } = useTranslation();
  const [
    selectedMessageId,
    setSelectedMessageId,
  ] = useState<string | undefined>(() =>
    readMessageId(location.href));
  const selectedMessageIdRef = useRef(selectedMessageId);
  const selectMessage = (messageId: string | undefined) => {
    selectedMessageIdRef.current = messageId;
    setSelectedMessageId(messageId);
  };
  const [
    showDeletedNotice,
    setShowDeletedNotice,
  ] = useState(false);
  const [
    direction,
    setDirection,
  ] = useState<DirectionFilter>(() =>
    readDirectionFilter(location.href));
  const messagesQuery = useMessagesQuery(direction);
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
  const messages = flattenUniqueMessages(messagesQuery.data?.pages ?? []);

  return (
    <>
      <TopBar />
      <main className="
        grid gap-6 p-4
        md:grid-cols-[minmax(280px,1fr)_minmax(0,2fr)] md:p-6
      "
      >
        <MessageListPanel
          direction={direction}
          errorMessage={errorMessage}
          hasNextPage={messagesQuery.hasNextPage}
          isFetching={messagesQuery.isFetching}
          isLoadingMore={messagesQuery.isFetchingNextPage}
          isPlaceholderData={messagesQuery.isPlaceholderData}
          messages={messages}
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
          onSelect={handleSelectMessage}
          selectedMessageId={selectedMessageId}
        />
        <MessageDetailPanel
          key={selectedMessageId ?? "none"}
          messageId={selectedMessageId}
          onDeleted={handleDeletedMessage}
          showDeletedNotice={showDeletedNotice}
        />
      </main>
    </>
  );
};

export { InboxShell };
