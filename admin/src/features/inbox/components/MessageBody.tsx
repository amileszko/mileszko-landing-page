import { type JSX } from "react";
import { useTranslation } from "react-i18next";

interface MessageBodyProps {
  text: string
}

const MessageBody = ({ text }: MessageBodyProps): JSX.Element => {
  const { t } = useTranslation();

  return (
    <pre
      className="
        overflow-x-auto rounded-sm border border-border bg-surface-muted
        p-4 font-body text-sm leading-relaxed wrap-anywhere
        whitespace-pre-wrap text-ink
      "
      data-testid="message-body"
    >
      {text || t("message:noText")}
    </pre>
  );
};

export { MessageBody };
