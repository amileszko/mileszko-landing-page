import {
  MAX_ATTACHMENT_SIZE,
  MAX_ATTACHMENTS,
} from "@mileszko-landing-page/shared-contract";
import { Button } from "@mileszko-landing-page/ui";
import { cn } from "@mileszko-landing-page/ui/classNames";
import {
  MAX_TOTAL_ATTACHMENT_SIZE,
} from "@mileszko-landing-page/website-contract";
import { FileText, Image as ImageIcon, Paperclip, Upload } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { MediumBlock, SmallBlock } from "./Block";
import { H4 } from "./Header";

interface FileUploadProps {
  accept?: string
  description: string
  disabled?: boolean
  maxFiles?: number
  maxSize?: number
  maxTotalSize?: number
  onFilesChange: (files: File[]) => void
  placeholder: string
  surface?: "cockpit" | "default"
  value: File[]
}

const FileUpload = ({
  accept = ".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png,.gif,.webp",
  description,
  disabled = false,
  maxFiles = MAX_ATTACHMENTS,
  maxSize = MAX_ATTACHMENT_SIZE,
  maxTotalSize = MAX_TOTAL_ATTACHMENT_SIZE,
  onFilesChange,
  placeholder,
  surface = "default",
  value,
}: FileUploadProps) => {
  const [
    isDragActive,
    setIsDragActive,
  ] = useState(false);
  const [
    fileError,
    setFileError,
  ] = useState<string>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const isMaxFilesReached = value.length >= maxFiles;
  const isUploadDisabled = disabled || isMaxFilesReached;

  const validateFile = useCallback(
    (file: File): string | undefined => {
      if (file.size === 0) {
        return "empty";
      }

      if (file.size > maxSize) {
        return "tooLarge";
      }

      if (accept) {
        const acceptedTypes = accept.split(",")
          .map(type => type.trim());
        const fileExtension = file.name.includes(".") ?
          `.${file.name.split(".")
            .pop()
            ?.toLowerCase()}` :
          "";
        const mimeType = file.type;

        const isAccepted = acceptedTypes.some((acceptedType) => {
          return acceptedType.startsWith(".") ?
            fileExtension === acceptedType.toLowerCase() :
            mimeType === acceptedType ||
            mimeType.startsWith(acceptedType.replace(
              "*",
              "",
            ));
        });

        if (!isAccepted) {
          return "type";
        }
      }

      return undefined;
    },
    [
      maxSize,
      accept,
    ],
  );

  const handleFiles = useCallback(
    (files: File[] | null) => {
      if (!files) {
        return;
      }

      if (isMaxFilesReached) {
        setFileError("tooMany");
        return;
      }

      const nextFiles = [...value];
      let error: string | undefined;

      for (const file of files) {
        const validationError = validateFile(file);

        if (validationError) {
          error ??= validationError;
          continue;
        }

        const isDuplicate = nextFiles.some(existing =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified);

        if (isDuplicate) {
          continue;
        }

        if (nextFiles.length >= maxFiles) {
          error ??= "tooMany";
          break;
        }

        const nextTotalSize = nextFiles.reduce(
          (total, current) => total + current.size,
          file.size,
        );

        if (nextTotalSize > maxTotalSize) {
          error ??= "totalSize";
          continue;
        }

        nextFiles.push(file);
      }

      setFileError(error);
      onFilesChange(nextFiles);
    },
    [
      value,
      onFilesChange,
      maxFiles,
      maxTotalSize,
      isMaxFilesReached,
      validateFile,
    ],
  );

  const removeFile = useCallback(
    (index: number) => {
      const newFiles = value.filter((_, i) => i !== index);

      setFileError(undefined);
      onFilesChange(newFiles);
    },
    [
      value,
      onFilesChange,
    ],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!isUploadDisabled) {
        setIsDragActive(true);
      }
    },
    [isUploadDisabled],
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      setIsDragActive(false);
    },
    [],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      setIsDragActive(false);

      if (isUploadDisabled) {
        return;
      }

      const files = e.dataTransfer.files;

      handleFiles([...files]);
    },
    [
      isUploadDisabled,
      handleFiles,
    ],
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ?? [];

      handleFiles([...files]);
      e.target.value = "";
    },
    [handleFiles],
  );

  const handleClick = useCallback(
    () => {
      if (!isUploadDisabled && fileInputRef.current) {
        fileInputRef.current.click();
      }
    },
    [isUploadDisabled],
  );

  const formatFileSize = useCallback(
    (bytes: number): string => {
      if (bytes === 0) {
        return "0 B";
      }

      const k = 1024;
      const sizes = [
        "B",
        "KB",
        "MB",
        "GB",
      ];
      const i = Math.floor(Math.log(bytes) / Math.log(k));

      return `${Number.parseFloat((bytes / Math.pow(
        k,
        i,
      )).toFixed(2))} ${sizes[i]}`;
    },
    [],
  );

  const getFileIcon = useCallback(
    (file: File): React.JSX.Element => {
      const iconClassName = surface === "cockpit" ?
        "size-4 shrink-0 text-cockpit-muted" :
        "size-4 shrink-0 text-ink-muted";

      if (file.type.startsWith("image/")) {
        return (
          <ImageIcon
            aria-hidden="true"
            className={iconClassName}
            strokeWidth={2}
          />
        );
      }

      if (
        file.type.startsWith("text/") ||
        file.type === "application/pdf" ||
        file.type.includes("word") ||
        file.type.includes("document")
      ) {
        return (
          <FileText
            aria-hidden="true"
            className={iconClassName}
            strokeWidth={2}
          />
        );
      }

      return (
        <Paperclip
          aria-hidden="true"
          className={iconClassName}
          strokeWidth={2}
        />
      );
    },
    [surface],
  );

  return (
    <SmallBlock>
      <div
        className={
          cn(
            `
              relative flex w-full items-center justify-center
              rounded-sm border border-dashed transition-all duration-200
              ease-in-out
            `,
            surface === "cockpit" ?
              "min-h-28 border-cockpit-border bg-cockpit-card p-3.5 text-cockpit-muted" :
              `
                min-h-36 border-border-input bg-surface p-4 text-ink-muted
                md:p-6
              `,
            isDragActive && (
              surface === "cockpit" ?
                "border-brand-bright bg-cockpit-border/50 text-cockpit-ink" :
                "border-brand bg-brand-soft text-brand"
            ),
            isUploadDisabled && (
              surface === "cockpit" ?
                "cursor-not-allowed border-cockpit-border bg-cockpit text-cockpit-muted" :
                "cursor-not-allowed border-border bg-surface-muted text-ink-muted"
            ),
          )
        }
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          accept={accept}
          className="hidden"
          disabled={isUploadDisabled}
          multiple
          onChange={handleFileInputChange}
          ref={fileInputRef}
          type="file"
        />
        <MediumBlock className="items-center justify-center">
          <SmallBlock className="items-center text-center">
            <p className="text-sm">{isDragActive ? t("common:fileUpload.dropFiles") : placeholder}</p>
            <p className="text-xs">{description}</p>
          </SmallBlock>
          {
            !isDragActive && (
              <Button
                disabled={isUploadDisabled}
                onClick={handleClick}
                size="sm"
                type="button"
                variant={
                  surface === "cockpit" ?
                    "cta-cockpit-secondary" :
                    "cta-secondary"
                }
              >
                <Upload
                  aria-hidden="true"
                  className="size-4 shrink-0"
                  strokeWidth={2}
                />
                {t("common:fileUpload.selectFiles")}
              </Button>
            )
          }
        </MediumBlock>
      </div>
      {
        fileError && (
          <p
            className={
              surface === "cockpit" ?
                "text-xs text-error-200" :
                "text-xs text-error-600"
            }
            role="alert"
          >
            {
              t(`common:fileUpload.errors.${fileError}`, {
                maxFiles,
                maxSizeMb: Math.round(maxSize / 1024 / 1024),
                maxTotalSizeMb: Math.round(maxTotalSize / 1024 / 1024),
              })
            }
          </p>
        )
      }
      {
        value.length > 0 && (
          <SmallBlock>
            <H4
              className={
                surface === "cockpit" ?
                  "text-sm font-normal text-cockpit-ink" :
                  "text-sm font-normal"
              }
            >
              {`${t("common:fileUpload.selectedFiles")} (${value.length}/${maxFiles})`}
            </H4>
            {
              value.map((file, index) => (
                <div
                  className={
                    cn(
                      `
                        flex w-full items-center justify-between gap-4
                        rounded-sm border px-3.5 py-2.5 transition-colors
                        duration-200 ease-in-out
                      `,
                      surface === "cockpit" ?
                        `
                          border-cockpit-border bg-cockpit-card text-cockpit-ink
                          hover:border-cockpit-muted
                        ` :
                        `
                          border-border bg-surface
                          hover:border-border-strong
                        `,
                    )
                  }
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                >
                  <div className="flex flex-1 items-center gap-3">
                    {getFileIcon(file)}
                    <div className="flex flex-col gap-0.5">
                      <p className="text-sm font-medium">{file.name}</p>
                      <p
                        className={
                          surface === "cockpit" ?
                            "font-mono text-xs text-cockpit-muted" :
                            "font-mono text-xs text-ink-muted"
                        }
                      >
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <Button
                    className={
                      surface === "cockpit" ?
                        `
                          font-mono text-xs text-brand-bright
                          hover:underline
                        ` :
                        "text-xs"
                    }
                    disabled={disabled}
                    onClick={
                      () => {
                        removeFile(index);
                      }
                    }
                    type="button"
                    variant={surface === "cockpit" ? "brand-link" : "cta-link"}
                  >
                    {t("common:fileUpload.removeFile")}
                  </Button>
                </div>
              ))
            }
          </SmallBlock>
        )
      }
    </SmallBlock>
  );
};

export { FileUpload };
