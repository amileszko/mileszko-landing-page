import {
  type adminAttachmentSchema,
} from "@mileszko-landing-page/admin-contract";
import { type JSX } from "react";
import { type z } from "zod";

import { isSafeAttachmentUrl } from "../attachmentUrl";

type Attachment = z.output<typeof adminAttachmentSchema>;

interface AttachmentListProps {
  attachments: Attachment[]
}

const AttachmentList = ({
  attachments,
}: AttachmentListProps): JSX.Element => {
  const pageProtocol = globalThis.location.protocol;

  return (
    <div
      className="my-3 flex flex-col gap-1"
      data-testid="message-attachments"
    >
      {
        attachments.map((attachment) => {
          if (!isSafeAttachmentUrl(
            attachment.url,
            pageProtocol,
          )) {
            return (
              <span key={attachment.id}>
                {attachment.filename}
              </span>
            );
          }

          return (
            <a
              className="
                text-brand underline decoration-1 underline-offset-3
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
    </div>
  );
};

export { AttachmentList };
