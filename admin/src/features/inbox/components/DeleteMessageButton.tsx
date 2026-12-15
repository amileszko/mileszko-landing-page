import { Button, ConfirmDialog } from "@mileszko-landing-page/ui";
import { type JSX, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useDeleteMessageMutation } from "../api/useDeleteMessageMutation";

interface DeleteMessageButtonProps {
  messageId: string
  onDeleted: (messageId: string) => void
  onDeletingChange: (isDeleting: boolean) => void
  onStatusChange: (status: string) => void
}

const DeleteMessageButton = ({
  messageId,
  onDeleted,
  onDeletingChange,
  onStatusChange,
}: DeleteMessageButtonProps): JSX.Element => {
  const { t } = useTranslation();
  const deleteMutation = useDeleteMessageMutation();
  const [
    isConfirmOpen,
    setIsConfirmOpen,
  ] = useState(false);
  const isConfirmingRef = useRef(false);
  const confirmDelete = () => {
    if (isConfirmingRef.current || deleteMutation.isPending) {
      return;
    }

    isConfirmingRef.current = true;
    setIsConfirmOpen(false);
    onDeletingChange(true);
    onStatusChange(t("message:deleting"));
    deleteMutation.mutate(
      { messageId },
      {
        onError: (error) => {
          onDeletingChange(false);
          onStatusChange(error.message);
        },
        onSettled: () => {
          isConfirmingRef.current = false;
        },
        onSuccess: () => {
          onDeleted(messageId);
        },
      },
    );
  };

  return (
    <>
      <Button
        className="mt-3"
        disabled={deleteMutation.isPending}
        isLoading={deleteMutation.isPending}
        onClick={
          () => {
            setIsConfirmOpen(true);
          }
        }
        type="button"
        variant="danger"
      >
        {t("message:deleteMessage")}
      </Button>
      <ConfirmDialog
        cancelLabel={t("common:cancel")}
        confirmLabel={t("message:deleteMessage")}
        description={t("message:deleteConfirm")}
        isConfirming={deleteMutation.isPending}
        onCancel={
          () => {
            setIsConfirmOpen(false);
          }
        }
        onConfirm={confirmDelete}
        open={isConfirmOpen}
        title={t("message:deleteConfirmTitle")}
        tone="danger"
      />
    </>
  );
};

export { DeleteMessageButton };
