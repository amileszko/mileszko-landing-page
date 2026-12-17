import { type JSX, useState } from "react";
import { useTranslation } from "react-i18next";

import { publicEnv } from "../../../config/publicEnv";
import {
  ConfigurationDossier,
} from "../../configurationDossier/components/ConfigurationDossier";
import {
  buildConfigurationDossier,
} from "../../configurationDossier/configurationDossier";
import { useMessageDetailQuery } from "../api/useMessageDetailQuery";
import { AttachmentList } from "./AttachmentList";
import { DeleteMessageButton } from "./DeleteMessageButton";
import { MessageBody } from "./MessageBody";
import { MessageMetadata } from "./MessageMetadata";
import { ReplyForm } from "./ReplyForm";
import { StatusMessage } from "./StatusMessage";

interface MessageDetailPanelProps {
  messageId: string | undefined
  onDeleted: (messageId: string) => void
  showDeletedNotice: boolean
}

const ignoreStatus = (status: string) => status;

const MessageDetailPanel = ({
  messageId,
  onDeleted,
  showDeletedNotice,
}: MessageDetailPanelProps): JSX.Element => {
  const { t } = useTranslation();
  const [
    actionStatus,
    setActionStatus,
  ] = useState("");
  const [
    isDeleting,
    setIsDeleting,
  ] = useState(false);
  const detailQuery = useMessageDetailQuery(
    isDeleting ? undefined : messageId,
  );
  const detail = detailQuery.data;
  let statusText = "";

  if (messageId === undefined) {
    statusText = showDeletedNotice ?
      t("message:deleted") :
      t("inbox:selectMessage");
  }
  else if (!isDeleting && detailQuery.isPending) {
    statusText = t("common:loading");
  }
  else if (!isDeleting && detailQuery.isError) {
    statusText = detailQuery.error.message;
  }

  return (
    <section
      aria-labelledby="detail-heading"
      className="
        min-w-0 rounded-sm border border-border bg-surface
        p-5 shadow-xs
      "
    >
      <h2
        className="text-h4 font-semibold"
        id="detail-heading"
      >
        {t("message:detailsHeading")}
      </h2>
      <StatusMessage testId="detail-status">
        {statusText}
      </StatusMessage>
      {
        detail && (
          <article>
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
            <ReplyForm
              isHidden={detail.message.Direction !== "inbound"}
              messageId={detail.message.MessageId}
              onStatusChange={setActionStatus}
            />
          </article>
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
        (detail !== undefined || isDeleting) &&
        (
          <>
            <DeleteMessageButton
              messageId={messageId}
              onDeleted={onDeleted}
              onDeletingChange={setIsDeleting}
              onStatusChange={setActionStatus}
            />
            <StatusMessage testId="action-status">
              {actionStatus}
            </StatusMessage>
          </>
        )
      }
    </section>
  );
};

export { MessageDetailPanel };
