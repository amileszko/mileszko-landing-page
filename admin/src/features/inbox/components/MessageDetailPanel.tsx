import { Button, ConfirmDialog } from "@mileszko-landing-page/ui";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { type JSX, type RefObject, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { publicEnv } from "../../../config/publicEnv";
import {
  ConfigurationDossier,
} from "../../configurationDossier/components/ConfigurationDossier";
import {
  buildConfigurationDossier,
} from "../../configurationDossier/configurationDossier";
import { useDeleteMessageMutation } from "../api/useDeleteMessageMutation";
import { useThreadMessageDetails } from "../api/useMessageDetailQuery";
import { formatDate } from "../formatDate";
import { type MessageThread } from "../messageThreads";
import { AttachmentList } from "./AttachmentList";
import { DeleteMessageButton } from "./DeleteMessageButton";
import { MessageBody } from "./MessageBody";
import { MessageMetadata } from "./MessageMetadata";
import { ReplyForm } from "./ReplyForm";
import { StatusMessage, type StatusTone } from "./StatusMessage";

interface DeleteTarget {
  isReply: boolean
  messageId: string
}

interface MessageDetailPanelProps {
  messageId: string | undefined
  onBackToList: () => void
  onDeleted: (messageId: string) => void
  panelRef: RefObject<HTMLElement | null>
  showDeletedNotice: boolean
  thread: MessageThread | undefined
}

const ignoreStatus = (status: string) => status;

const resolveStatusTone = (
  status: string,
  sentText: string,
  deletedText: string,
  loadingText: string,
  sendingText: string,
  deletingText: string,
): StatusTone => {
  if (!status) {
    return "default";
  }

  if (status === sentText || status === deletedText) {
    return "success";
  }

  if (
    [
      deletingText,
      loadingText,
      sendingText,
    ].includes(status)
  ) {
    return "default";
  }

  return "error";
};

const MessageDetailPanel = ({
  messageId,
  onBackToList,
  onDeleted,
  panelRef,
  showDeletedNotice,
  thread,
}: MessageDetailPanelProps): JSX.Element => {
  const { t } = useTranslation();
  const deleteMutation = useDeleteMessageMutation();
  const [
    actionStatus,
    setActionStatus,
  ] = useState("");
  const [
    deletingMessageIds,
    setDeletingMessageIds,
  ] = useState<string[]>([]);
  const [
    pendingDelete,
    setPendingDelete,
  ] = useState<DeleteTarget | undefined>(undefined);
  const isConfirmingDeleteRef = useRef(false);
  const rawMessageIds = thread ?
    thread.messageIds :
    (messageId === undefined ? [] : [messageId]);
  const activeMessageIds = rawMessageIds.filter(
    id => !deletingMessageIds.includes(id),
  );
  const detailQueries = useThreadMessageDetails(activeMessageIds);
  const loadedDetails = detailQueries
    .map(query => query.data)
    .filter((item): item is NonNullable<typeof item> => item !== undefined);
  const isAnyPending = detailQueries.some(query => query.isPending);
  const firstError = detailQueries.find(query => query.isError)?.error;
  const isDeletingAll =
    rawMessageIds.length > 0 && activeMessageIds.length === 0;
  let statusText = "";
  let statusTone: StatusTone = "default";

  if (messageId === undefined) {
    statusText = showDeletedNotice ?
      t("message:deleted") :
      t("inbox:selectMessage");
    statusTone = showDeletedNotice ? "success" : "default";
  }
  else if (!isDeletingAll && isAnyPending && loadedDetails.length === 0) {
    statusText = t("common:loading");
  }
  else if (
    !isDeletingAll &&
    firstError !== undefined &&
    loadedDetails.length === 0
  ) {
    statusText = firstError.message;
    statusTone = "error";
  }

  let latestInboundIdFromDetails: string | undefined;

  for (let index = loadedDetails.length - 1; index >= 0; index -= 1) {
    const candidate = loadedDetails[index];

    if (candidate.message.Direction === "inbound") {
      latestInboundIdFromDetails = candidate.message.MessageId;
      break;
    }
  }

  const replyTargetId =
    thread?.latestInboundId ?? latestInboundIdFromDetails;
  const isThreadMultiMessage = loadedDetails.length > 1;
  const headerSubject = thread ?
    (thread.subject || t("inbox:noSubject")) :
    (loadedDetails[0]?.message.Subject || t("message:detailsHeading"));
  const handleDeletingChange = (
    targetMessageId: string,
    deleting: boolean,
  ) => {
    setDeletingMessageIds(current => (
      deleting ?
        (current.includes(targetMessageId) ?
          current :
          [
            ...current,
            targetMessageId,
          ]) :
        current.filter(id => id !== targetMessageId)
    ));
  };
  const confirmDelete = () => {
    if (
      !pendingDelete ||
      isConfirmingDeleteRef.current ||
      deleteMutation.isPending
    ) {
      return;
    }

    const targetId = pendingDelete.messageId;

    isConfirmingDeleteRef.current = true;
    setPendingDelete(undefined);
    handleDeletingChange(targetId, true);
    setActionStatus(t("message:deleting"));
    deleteMutation.mutate(
      { messageId: targetId },
      {
        onError: (error) => {
          handleDeletingChange(targetId, false);
          setActionStatus(error.message);
        },
        onSettled: () => {
          isConfirmingDeleteRef.current = false;
        },
        onSuccess: () => {
          handleDeletingChange(targetId, false);
          setActionStatus(t("message:deleted"));
          onDeleted(targetId);
        },
      },
    );
  };
  const actionTone = resolveStatusTone(
    actionStatus,
    t("message:replySent"),
    t("message:deleted"),
    t("common:loading"),
    t("message:replySending"),
    t("message:deleting"),
  );

  return (
    <section
      aria-labelledby="detail-heading"
      className="
        flex min-w-0 flex-col rounded-sm border
        border-border bg-surface shadow-xs
        md:min-h-0 md:overflow-hidden
      "
      ref={panelRef}
    >
      <div className="
        shrink-0 border-b border-border bg-surface px-5
        py-4
      "
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2
              className="sr-only"
              id="detail-heading"
            >
              {t("message:detailsHeading")}
            </h2>
            <p className="truncate text-h4 font-semibold text-ink">
              {messageId === undefined ? t("message:detailsHeading") : headerSubject}
            </p>
            {
              thread && (
                <p className="mt-0.5 truncate text-xs text-ink-muted">
                  {thread.participant}
                  {" · "}
                  {t("message:threadCount", { count: thread.messages.length })}
                </p>
              )
            }
          </div>
          {
            messageId !== undefined && (
              <Button
                className="md:hidden"
                onClick={onBackToList}
                size="sm"
                type="button"
                variant="cta-secondary"
              >
                {`↑ ${t("inbox:backToList")}`}
              </Button>
            )
          }
        </div>
      </div>

      <div className="
        flex-1 p-5
        md:overflow-y-auto
      "
      >
        <StatusMessage
          className={statusText ? "mb-4" : undefined}
          testId="detail-status"
          tone={statusTone}
        >
          {statusText}
        </StatusMessage>
        {
          loadedDetails.length > 0 && (
            <div className="flex flex-col gap-5">
              {
                loadedDetails.map((detail) => {
                  const isOutbound = detail.message.Direction === "outbound";

                  return (
                    <article
                      className={
                        cn(
                          "rounded-sm border p-4",
                          isOutbound ?
                            "border-l-[3px] border-border-strong border-l-ink-muted bg-canvas/50" :
                            "border-l-[3px] border-border border-l-brand bg-surface",
                        )
                      }
                      data-testid="thread-message"
                      key={detail.message.MessageId}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <span
                            className={
                              cn(
                                `
                                  inline-flex items-center rounded-sm border px-2
                                  py-0.5 font-mono text-xs font-semibold
                                `,
                                isOutbound ?
                                  "border-border-strong bg-surface text-ink-secondary" :
                                  "border-brand-border bg-brand-soft text-brand",
                              )
                            }
                          >
                            {t(`message:direction.${detail.message.Direction}`)}
                          </span>
                          <span className="truncate text-sm font-medium text-ink">
                            {
                              isOutbound ?
                                detail.message.To :
                                detail.message.From
                            }
                          </span>
                          <time
                            className="font-mono text-xs text-ink-muted"
                            dateTime={detail.message.ReceivedAt}
                          >
                            {formatDate(detail.message.ReceivedAt)}
                          </time>
                        </div>
                        <DeleteMessageButton
                          isDeleting={
                            deletingMessageIds.includes(
                              detail.message.MessageId,
                            )
                          }
                          isReply={isThreadMultiMessage && isOutbound}
                          onRequestDelete={
                            () => {
                              setPendingDelete({
                                isReply: isThreadMultiMessage && isOutbound,
                                messageId: detail.message.MessageId,
                              });
                            }
                          }
                        />
                      </div>
                      <MessageMetadata message={detail.message} />
                      <ConfigurationDossier
                        dossier={
                          buildConfigurationDossier(
                            detail.message.Metadata?.configuration,
                            publicEnv.websiteOrigin,
                          )
                        }
                      />
                      <MessageBody text={detail.message.Text} />
                      <AttachmentList
                        attachments={detail.attachments}
                        isQuarantined={Boolean(detail.message.Quarantined)}
                      />
                    </article>
                  );
                })
              }
              <ReplyForm
                isHidden={replyTargetId === undefined}
                messageId={replyTargetId}
                onStatusChange={setActionStatus}
              />
            </div>
          )
        }
        {
          messageId === undefined && (
            <ReplyForm
              isHidden
              messageId={undefined}
              onStatusChange={ignoreStatus}
            />
          )
        }
        {
          messageId !== undefined &&
          (loadedDetails.length > 0 || deletingMessageIds.length > 0) &&
          (
            <StatusMessage
              className={actionStatus ? "mt-4" : undefined}
              testId="action-status"
              tone={actionTone}
            >
              {actionStatus}
            </StatusMessage>
          )
        }
        <ConfirmDialog
          cancelLabel={t("common:cancel")}
          confirmLabel={
            pendingDelete?.isReply ?
              t("message:deleteReply") :
              t("message:deleteMessage")
          }
          description={
            pendingDelete?.isReply ?
              t("message:deleteReplyConfirm") :
              t("message:deleteConfirm")
          }
          isConfirming={deleteMutation.isPending}
          onCancel={
            () => {
              setPendingDelete(undefined);
            }
          }
          onConfirm={confirmDelete}
          open={pendingDelete !== undefined}
          title={
            pendingDelete?.isReply ?
              t("message:deleteReplyConfirmTitle") :
              t("message:deleteConfirmTitle")
          }
          tone="danger"
        />
      </div>
    </section>
  );
};

export { MessageDetailPanel };
