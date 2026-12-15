import {
  ActionLabel,
  Button,
  ButtonLoadingIndicator,
  Input,
  Link,
  TextArea,
  TextLink,
} from "@components";
import { FileUpload } from "@components/FileUpload";
import {
  MAX_ATTACHMENT_SIZE_MB,
  MAX_ATTACHMENTS,
} from "@mileszko-landing-page/shared-contract";
import { cn } from "@mileszko-landing-page/ui/classNames";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_EMAIL_LENGTH,
} from "@mileszko-landing-page/website-contract";
import { Paperclip } from "lucide-react";
import { useId, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";
import { z } from "zod";

import { trackBookCallClick, trackEvent } from "../../../utils/gtmUtils";
import {
  getHttpStatus,
  resolveSubmissionErrorKey,
} from "../../../utils/httpError";
import {
  serializeContactMessageFormData,
  useSendContactMessageMutation,
} from "../../contact/api";
import { TRACK_COOPERATION } from "../cooperation";
import { type ConfiguratorState } from "../index";

interface ConfiguratorSubmitFormProps {
  className?: string
  state: ConfiguratorState
}

const ConfiguratorSubmitForm = ({
  className,
  state,
}: ConfiguratorSubmitFormProps) => {
  type FormStatus = "error" | "idle" | "success";
  type EmailError = "emailInvalid" | "emailRequired" | "emailTooLong";
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const {
    isPending,
    mutateAsync: sendContactMessage,
  } = useSendContactMessageMutation();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<EmailError>();
  const [note, setNote] = useState("");
  const [nda, setNda] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [showAttachments, setShowAttachments] = useState(false);
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [submitErrorKey, setSubmitErrorKey] = useState<string>();
  const attachmentsId = useId();
  const emailErrorId = useId();
  const cooperation = TRACK_COOPERATION[state.t];

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPending) {
      return;
    }

    setFormStatus("idle");
    setSubmitErrorKey(undefined);

    const emailInput = event.currentTarget.elements.namedItem("email");

    if (!(emailInput instanceof HTMLInputElement)) {
      return;
    }

    const trimmedEmail = email.trim();

    if (trimmedEmail === "") {
      setEmailError("emailRequired");
      emailInput.focus();
      return;
    }

    if (trimmedEmail.length > MAX_EMAIL_LENGTH) {
      setEmailError("emailTooLong");
      emailInput.focus();
      return;
    }

    if (!z.email()
      .safeParse(trimmedEmail).success) {
      setEmailError("emailInvalid");
      emailInput.focus();
      return;
    }

    setEmailError(undefined);

    try {
      const result = await sendContactMessage({
        body: {
          attachments: files,
          configuration: JSON.stringify(state),
          cooperation,
          description: note.trim() || undefined,
          email: trimmedEmail,
          nda: nda ? "Tak" : undefined,
        },
        bodySerializer: serializeContactMessageFormData,
      });

      if (result.messageDelivered) {
        setFormStatus("success");
        setSubmitErrorKey(undefined);
        setNote("");
        setFiles([]);
        setNda(false);
        setShowAttachments(false);
        trackEvent(
          "generate_lead",
          {
            cooperation,
            form_type: "configurator",
          },
        );
      }
      else {
        setFormStatus("error");
      }
    }
    catch (error) {
      setSubmitErrorKey(resolveSubmissionErrorKey(getHttpStatus(error)));
      setFormStatus("error");
    }
  };

  return (
    <form
      className={cn("flex flex-col gap-3", className)}
      noValidate
      onSubmit={handleSubmit}
    >
      <label className="
        flex flex-col gap-1.5 text-xs font-medium
        text-cockpit-muted
      "
      >
        {t("configurator:receipt.emailLabel")}
        <Input
          aria-describedby={emailError ? emailErrorId : undefined}
          aria-invalid={emailError ? true : undefined}
          autoComplete="email"
          className="
            border-cockpit-border bg-cockpit-card text-cockpit-ink
            placeholder:text-cockpit-muted
            hover:border-brand-bright
            focus-visible:border-brand-bright
          "
          name="email"
          onChange={
            (event) => {
              setEmail(event.target.value);
              setEmailError(undefined);
            }
          }
          placeholder={t("configurator:receipt.emailPlaceholder")}
          required
          type="email"
          value={email}
        />
        {
          emailError && (
            <p
              className="text-xs text-error-200"
              id={emailErrorId}
              role="alert"
            >
              {t(`configurator:form.${emailError}`)}
            </p>
          )
        }
      </label>

      <label className="
        flex flex-col gap-1.5 text-xs font-medium
        text-cockpit-muted
      "
      >
        {t("configurator:receipt.noteLabel")}
        <TextArea
          className="
            min-h-16 border-cockpit-border bg-cockpit-card text-cockpit-ink
            placeholder:text-cockpit-muted
            hover:border-brand-bright
            focus-visible:border-brand-bright
          "
          maxLength={MAX_DESCRIPTION_LENGTH}
          name="description"
          onChange={
            (event) => {
              setNote(event.target.value);
            }
          }
          placeholder={t("configurator:receipt.notePlaceholder")}
          rows={2}
          value={note}
        />
      </label>

      <button
        aria-controls={attachmentsId}
        aria-expanded={showAttachments}
        className="
          flex w-fit cursor-pointer items-center gap-2
          text-xs font-semibold text-cockpit-ink underline underline-offset-4
          hover:text-brand-bright
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright
        "
        onClick={
          () => {
            setShowAttachments(current => !current);
          }
        }
        type="button"
      >
        <Paperclip aria-hidden="true" className="size-4" strokeWidth={2} />
        {t("configurator:receipt.attachmentsToggle")}
      </button>

      {
        showAttachments && (
          <div id={attachmentsId}>
            <FileUpload
              description={
                t(
                  "configurator:receipt.attachmentsDescription",
                  {
                    maxFiles: MAX_ATTACHMENTS,
                    maxSizeMb: MAX_ATTACHMENT_SIZE_MB,
                  },
                )
              }
              maxFiles={MAX_ATTACHMENTS}
              onFilesChange={setFiles}
              placeholder={t("configurator:receipt.attachmentsPlaceholder")}
              surface="cockpit"
              value={files}
            />
            <p className="mt-3 text-xs leading-5 text-cockpit-muted">
              {t("common:attachments.warning")}
            </p>
          </div>
        )
      }

      <label className="
        flex cursor-pointer items-center gap-3 text-xs
        text-cockpit-muted
      "
      >
        <input
          checked={nda}
          className="size-4 accent-brand-bright"
          onChange={
            (event) => {
              setNda(event.target.checked);
            }
          }
          type="checkbox"
        />
        {t("configurator:receipt.ndaLabel")}
      </label>

      <Button
        isLoading={isPending}
        size="lg"
        type="submit"
        variant="cta-primary"
      >
        <ActionLabel>{t("configurator:receipt.submit")}</ActionLabel>
        <ButtonLoadingIndicator />
      </Button>

      {
        formStatus === "success" && (
          <div
            className="
              rounded-sm border border-brand-bright/40 bg-brand/20 px-3
              py-2 text-xs text-brand-bright
            "
            role="status"
          >
            <p>{t("configurator:form.success")}</p>
            <p className="mt-1 text-cockpit-muted">
              {t("configurator:form.successHint")}
            </p>
            <Link
              className="mt-2 w-fit"
              href={t("paths:calendar")}
              onClick={
                () => {
                  trackBookCallClick("configurator-success");
                }
              }
              rel="noopener noreferrer"
              target="_blank"
              variant="cta-cockpit-link"
            >
              <ActionLabel direction="external">
                {t("configurator:form.successCalendarLabel")}
              </ActionLabel>
            </Link>
          </div>
        )
      }

      {
        formStatus === "error" && (
          <p
            className="
              rounded-sm border border-error-400/50 bg-error-900/40 px-3
              py-2 text-xs text-error-200
            "
            role="alert"
          >
            {t(`configurator:form.${submitErrorKey ?? "submitError"}`)}
          </p>
        )
      }

      <p className="text-xs leading-5 text-cockpit-muted">
        <Trans
          components={
            {
              privacyPolicyLink: (
                <TextLink
                  href={t("paths:privacyPolicy")}
                  tone="cockpit"
                />
              ),
            }
          }
          i18nKey="contact:sections.brief.privacyNotice"
          t={t}
        />
      </p>
    </form>
  );
};

export { ConfiguratorSubmitForm };
