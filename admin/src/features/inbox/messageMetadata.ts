import { type adminMessageSchema } from "@mileszko-landing-page/inbox";
import { type z } from "zod";

import { formatDate } from "./formatDate";

type InboxMessage = z.output<typeof adminMessageSchema>;

type MessageCopy = (
  key: string,
  options?: { defaultValue: string },
) => string;

interface MetadataField {
  label: string
  value: string
}

const formatAuthVerdict = (
  verdict: Record<string, string | undefined>,
): string => Object.entries(verdict)
  .filter((entry): entry is [string, string] => entry[1] !== undefined)
  .map(([
    mechanism,
    value,
  ]) => `${mechanism.toUpperCase()}: ${value}`)
  .join(" · ");

const buildMessageMetadataFields = (
  message: InboxMessage,
  translate: MessageCopy,
): MetadataField[] => {
  const metadata = message.Metadata ?? {
    cooperation: message.Cooperation,
    nda: message.Nda,
    referralSource: message.ReferralSource,
  };
  const fields: MetadataField[] = [
    {
      label: translate("message:metadata.direction"),
      value: translate(`message:direction.${message.Direction}`),
    },
    {
      label: translate("message:metadata.from"),
      value: message.From,
    },
    {
      label: translate("message:metadata.to"),
      value: message.To,
    },
    {
      label: translate("message:metadata.subject"),
      value: message.Subject || translate("inbox:noSubject"),
    },
  ];

  if (metadata.cooperation) {
    fields.push({
      label: translate("message:cooperationLabel"),
      value: translate(
        `cooperation:${metadata.cooperation}`,
        { defaultValue: metadata.cooperation },
      ),
    });
  }

  if (metadata.referralSource) {
    fields.push({
      label: translate("message:referralSourceLabel"),
      value: translate(
        `referralSource:${metadata.referralSource}`,
        { defaultValue: metadata.referralSource },
      ),
    });
  }

  if (metadata.nda) {
    fields.push({
      label: translate("message:ndaLabel"),
      value: metadata.nda,
    });
  }

  if (message.Quarantined) {
    fields.push({
      label: translate("message:quarantineLabel"),
      value: translate("message:quarantineWarning"),
    });
  }

  const authVerdict = message.AuthVerdict ?
    formatAuthVerdict(message.AuthVerdict) :
    "";

  if (authVerdict) {
    fields.push({
      label: translate("message:authVerdictLabel"),
      value: authVerdict,
    });
  }

  fields.push({
    label: translate("message:metadata.date"),
    value: formatDate(message.ReceivedAt),
  });

  return fields;
};

export {
  buildMessageMetadataFields,
  type InboxMessage,
  type MessageCopy,
  type MetadataField,
};
