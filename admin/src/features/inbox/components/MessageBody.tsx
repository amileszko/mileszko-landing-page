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
        max-h-[26rem] overflow-auto rounded-sm border border-border
        bg-surface-muted p-4 font-body leading-relaxed whitespace-pre-wrap
      "
      data-testid="message-body"
    >
      {text || t("message:noText")}
    </pre>
  );
};

export { MessageBody };
