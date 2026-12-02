import { cn } from "@utils/classNameUtils";
import { FileText, Image as ImageIcon, Paperclip, Upload } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { MAX_ATTACHMENT_SIZE, MAX_ATTACHMENTS } from "../constants/contact";
import { MediumBlock, SmallBlock } from "./Block";
import { Button } from "./Button/Button";
import { H4 } from "./Header";

interface FileUploadProps {
  accept?: string
  description: string
  disabled?: boolean
  maxFiles?: number
  maxSize?: number
  onFilesChange: (files: File[]) => void
  placeholder: string
  value: File[]
}

const FileUpload = ({
  accept = ".pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png,.gif,.webp",
  description,
  disabled = false,
  maxFiles = MAX_ATTACHMENTS,
  maxSize = MAX_ATTACHMENT_SIZE,
  onFilesChange,
  placeholder,
  value,
}: FileUploadProps) => {
  const [
    isDragActive,
    setIsDragActive,
  ] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  const isMaxFilesReached = value.length >= maxFiles;
  const isUploadDisabled = disabled || isMaxFilesReached;

  const isValidFile = useCallback(
    (file: File) => {
      if (file.size > maxSize) {
        return false;
      }

      if (accept) {
        const acceptedTypes = accept.split(",")
          .map(type => type.trim());
        const fileExtension = `.${file.name.split(".")
          .pop()
          ?.toLowerCase()}`;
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
          return false;
        }
      }

      return true;
    },
    [
      maxSize,
      accept,
    ],
  );

  const handleFiles = useCallback(
    (files: File[] | null) => {
      if (!files || isMaxFilesReached) {
        return;
      }

      const fileArray = [...files];
      const validFiles = fileArray.filter(file => isValidFile(file));
      const newFiles = [
        ...value,
        ...validFiles,
      ].slice(
        0,
        maxFiles,
      );

      onFilesChange(newFiles);
    },
    [
      value,
      onFilesChange,
      maxFiles,
      isMaxFilesReached,
      isValidFile,
    ],
  );

  const removeFile = useCallback(
    (index: number) => {
      const newFiles = value.filter((_, i) => i !== index);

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
      const validFiles = [...files].filter(file => isValidFile(file));

      handleFiles(validFiles);
    },
    [
      isUploadDisabled,
      handleFiles,
      isValidFile,
    ],
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ?? [];
      const validFiles = [...files].filter(file => isValidFile(file));

      handleFiles(validFiles);
    },
    [
      handleFiles,
      isValidFile,
    ],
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
      const iconClassName = "size-4 shrink-0 text-ink-muted";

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
    [],
  );

  return (
    <SmallBlock>
      <div
        className={
          cn(
            `
              relative flex min-h-36 w-full items-center
              justify-center rounded-sm border border-dashed border-border-input
              bg-surface p-4 text-ink-muted transition-all duration-200
              ease-in-out
              md:p-6
            `,
            isDragActive && "border-brand bg-brand-soft text-brand",
            isUploadDisabled &&
            "cursor-not-allowed border-border bg-surface-muted text-ink-muted",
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
                className="px-4 py-2 text-xs"
                disabled={isUploadDisabled}
                onClick={handleClick}
                type="button"
                variant="cta-secondary"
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
        value.length > 0 && (
          <SmallBlock>
            <H4 className="text-sm font-normal">
              {`${t("common:fileUpload.selectedFiles")} (${value.length}/${maxFiles})`}
            </H4>
            {
              value.map((file, index) => (
                <div
                  className={
                    `
                      flex w-full items-center justify-between gap-4
                      rounded-sm border border-border bg-surface p-4
                      transition-all duration-200 ease-in-out
                      hover:border-border-strong
                      md:p-6
                    `
                  }
                  key={file.name}
                >
                  <div className="flex flex-1 items-center gap-3">
                    {getFileIcon(file)}
                    <div className="flex flex-col gap-0.5">
                      <p className="text-sm font-medium">{file.name}</p>
                      <p className="font-mono text-xs text-ink-muted">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button
                    className="text-xs"
                    disabled={disabled}
                    onClick={
                      () => {
                        removeFile(index);
                      }
                    }
                    type="button"
                    variant="cta-link"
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
