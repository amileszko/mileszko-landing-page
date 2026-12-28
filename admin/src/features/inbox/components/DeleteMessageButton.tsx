import { Button } from "@mileszko-landing-page/ui";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

interface DeleteMessageButtonProps {
  className?: string
  isDeleting?: boolean
  isReply?: boolean
  onRequestDelete: () => void
}

const DeleteMessageButton = ({
  className,
  isDeleting = false,
  isReply = false,
  onRequestDelete,
}: DeleteMessageButtonProps): JSX.Element => {
  const { t } = useTranslation();
  const buttonLabel = isReply ?
    t("message:deleteReply") :
    t("message:deleteMessage");

  return (
    <Button
      className={className}
      disabled={isDeleting}
      isLoading={isDeleting}
      onClick={onRequestDelete}
      size="sm"
      type="button"
      variant="danger"
    >
      {buttonLabel}
    </Button>
  );
};

export { DeleteMessageButton };
