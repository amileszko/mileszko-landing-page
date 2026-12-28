import { type SyntheticEvent, useEffect, useId, useRef } from "react";

import { Button } from "../Button/Button";

interface ConfirmDialogProps {
  cancelLabel: string
  confirmLabel: string
  description: string
  isConfirming?: boolean
  onCancel: () => void
  onConfirm: () => void
  open: boolean
  title: string
  tone?: "danger" | "default"
}

const ConfirmDialog = ({
  cancelLabel,
  confirmLabel,
  description,
  isConfirming = false,
  onCancel,
  onConfirm,
  open,
  title,
  tone = "default",
}: ConfirmDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const isOpenRef = useRef(open);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    isOpenRef.current = open;
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        cancelButtonRef.current?.focus();
      }
    }
    else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onCancel();
  };

  const handleClose = () => {
    if (isOpenRef.current) {
      onCancel();
    }
  };

  return (
    <dialog
      aria-describedby={descriptionId}
      aria-labelledby={titleId}
      className="
        m-auto w-[min(32rem,calc(100vw-2rem))] rounded-sm border border-border
        bg-surface p-0 text-ink [color-scheme:light] shadow-xl
        backdrop:bg-ink/50
      "
      onCancel={handleCancel}
      onClose={handleClose}
      ref={dialogRef}
    >
      <div className="flex flex-col gap-4 p-5">
        <h2
          className="text-h4 font-semibold"
          id={titleId}
        >
          {title}
        </h2>
        <p
          className="text-sm text-ink-muted"
          id={descriptionId}
        >
          {description}
        </p>
        <div className="flex justify-end gap-2">
          <Button
            disabled={isConfirming}
            onClick={onCancel}
            ref={cancelButtonRef}
            variant="cta-secondary"
          >
            {cancelLabel}
          </Button>
          <Button
            disabled={isConfirming}
            isLoading={isConfirming}
            onClick={onConfirm}
            variant={tone === "danger" ? "danger" : "cta-primary"}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
};

export { ConfirmDialog, type ConfirmDialogProps };
