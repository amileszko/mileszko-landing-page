import { type adminAttachmentSchema } from "@mileszko-landing-page/inbox";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";
import { type z } from "zod";

import { isSafeAttachmentUrl } from "../attachmentUrl";

type Attachment = z.output<typeof adminAttachmentSchema>;

interface AttachmentListProps {
  attachments: Attachment[]
  isQuarantined: boolean
}

const AttachmentList = ({
  attachments,
  isQuarantined,
}: AttachmentListProps): JSX.Element => {
  const { t } = useTranslation();
  const pageProtocol = globalThis.location.protocol;

  if (attachments.length === 0) {
    return (
      <div
        className="hidden"
        data-testid="message-attachments"
      />
    );
  }

  return (
    <div
      className="mt-3 flex flex-wrap gap-2"
      data-testid="message-attachments"
    >
      {
        attachments.map((attachment) => {
          if (
            isQuarantined ||
            !isSafeAttachmentUrl(
              attachment.url,
              pageProtocol,
            )
          ) {
            return (
              <span
                className="
                  inline-flex items-center rounded-sm border border-border
                  bg-surface-muted px-2.5 py-1 font-mono text-xs
                  text-ink-muted
                "
                key={attachment.id}
              >
                {attachment.filename}
              </span>
            );
          }

          return (
            <a
              className="
                inline-flex items-center rounded-sm border border-brand-border
                bg-brand-soft px-2.5 py-1 font-mono text-xs
                font-medium text-brand underline decoration-1 underline-offset-3
                transition-colors
                hover:border-brand hover:text-brand-hover
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand focus-visible:outline-solid
              "
              href={attachment.url}
              key={attachment.id}
              rel="noopener noreferrer"
              target="_blank"
            >
              {attachment.filename}
            </a>
          );
        })
      }
      {
        isQuarantined && (
          <p
            className="w-full text-sm text-error-700"
            data-testid="attachments-blocked-notice"
          >
            {t("message:quarantinedAttachmentsBlocked")}
          </p>
        )
      }
    </div>
  );
};

export { AttachmentList };
