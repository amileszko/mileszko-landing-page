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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@components/Select";
import {
  MAX_ATTACHMENT_SIZE_MB,
  MAX_ATTACHMENTS,
  MAX_DESCRIPTION_LENGTH,
  MAX_EMAIL_LENGTH,
  ReferralSource,
} from "@mileszko-landing-page/contact";
import { z } from "@mileszko-landing-page/contact/zod";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { CircleAlert, Paperclip } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import { Trans, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { trackBookCallClick, trackEvent } from "../../../utils/gtmUtils";
import {
  getHttpStatus,
  resolveSubmissionErrorKey,
} from "../../../utils/httpError";
import {
  REFERRAL_SOURCE_ORDER,
  serializeContactMessageFormData,
  useSendContactMessageMutation,
} from "../../contact";
import { TRACK_COOPERATION } from "../cooperation";
import {
  configuratorStateDraftStore,
  configuratorSubmitDraftStore,
} from "../draft";
import { type ConfiguratorState } from "../index";

interface ConfiguratorSubmitFormProps {
  className?: string
  state: ConfiguratorState
}

const focusInvalidEmail = (emailInput: HTMLInputElement) => {
  const prefersReducedMotion = globalThis.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const scrollTarget = emailInput.closest("[data-field]") ?? emailInput;

  scrollTarget.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "center",
  });
  emailInput.focus({ preventScroll: true });
};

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
  const draft = useSyncExternalStore(
    configuratorSubmitDraftStore.subscribe,
    configuratorSubmitDraftStore.getSnapshot,
    configuratorSubmitDraftStore.getServerSnapshot,
  );
  const [emailError, setEmailError] = useState<EmailError>();
  const [files, setFiles] = useState<File[]>([]);
  const [showAttachments, setShowAttachments] = useState(false);
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [submitErrorKey, setSubmitErrorKey] = useState<string>();
  const attachmentsId = useId();
  const emailInputId = useId();
  const emailErrorId = useId();
  const referralSourceId = useId();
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

    const trimmedEmail = draft.email.trim();

    if (trimmedEmail === "") {
      setEmailError("emailRequired");
      focusInvalidEmail(emailInput);
      return;
    }

    if (trimmedEmail.length > MAX_EMAIL_LENGTH) {
      setEmailError("emailTooLong");
      focusInvalidEmail(emailInput);
      return;
    }

    if (!z.email()
      .safeParse(trimmedEmail).success) {
      setEmailError("emailInvalid");
      focusInvalidEmail(emailInput);
      return;
    }

    setEmailError(undefined);

    try {
      const result = await sendContactMessage({
        body: {
          attachments: files,
          configuration: JSON.stringify(state),
          cooperation,
          description: draft.note.trim() || undefined,
          email: trimmedEmail,
          nda: draft.nda ? "Tak" : undefined,
          ...(draft.referralSource && {
            referralSource: draft.referralSource,
          }),
        },
        bodySerializer: serializeContactMessageFormData,
      });

      if (result.messageDelivered) {
        configuratorSubmitDraftStore.clearDraft();
        configuratorStateDraftStore.clearDraft();
        setFormStatus("success");
        setSubmitErrorKey(undefined);
        setFiles([]);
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

  const validationSummaryKey = emailError === "emailRequired" ?
    "validationSummaryRequired" :
    "validationSummaryInvalid";

  return (
    <form
      className={cn("flex flex-col gap-3 [color-scheme:dark]", className)}
      data-surface="cockpit"
      noValidate
      onSubmit={handleSubmit}
    >
      <p className="text-xs text-cockpit-muted">
        {t("configurator:receipt.requiredLegend")}
      </p>

      <div
        className="flex scroll-mt-28 flex-col gap-1.5"
        data-field="email"
      >
        <label
          className="text-xs font-medium text-cockpit-muted"
          htmlFor={emailInputId}
        >
          {t("configurator:receipt.emailLabel")}
          <span aria-hidden="true" className="ml-0.5 text-brand-bright">
            *
          </span>
        </label>
        <Input
          aria-describedby={emailError ? emailErrorId : undefined}
          aria-invalid={emailError ? true : undefined}
          aria-required="true"
          autoComplete="email"
          className="
            border-cockpit-border bg-cockpit-card text-cockpit-ink
            placeholder:text-cockpit-muted
            hover:border-brand-bright
            focus-visible:border-brand-bright
            aria-[invalid=true]:border-error-400
          "
          disabled={isPending}
          id={emailInputId}
          name="email"
          onChange={
            (event) => {
              const nextEmail = event.target.value;

              configuratorSubmitDraftStore.setDraft(current => ({
                ...current,
                email: nextEmail,
              }));
              setEmailError(undefined);
            }
          }
          placeholder={t("configurator:receipt.emailPlaceholder")}
          required
          type="email"
          value={draft.email}
        />
        {
          emailError && (
            <div className="flex items-center gap-1.5">
              <CircleAlert
                aria-hidden="true"
                className="size-3.5 shrink-0 text-error-400"
                strokeWidth={2}
              />
              <p
                className="text-xs text-error-200"
                id={emailErrorId}
              >
                {t(`configurator:form.${emailError}`)}
              </p>
            </div>
          )
        }
      </div>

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
          disabled={isPending}
          maxLength={MAX_DESCRIPTION_LENGTH}
          name="description"
          onChange={
            (event) => {
              const nextNote = event.target.value;

              configuratorSubmitDraftStore.setDraft(current => ({
                ...current,
                note: nextNote,
              }));
            }
          }
          placeholder={t("configurator:receipt.notePlaceholder")}
          rows={2}
          value={draft.note}
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <label
          className="text-xs font-medium text-cockpit-muted"
          htmlFor={referralSourceId}
        >
          {t("contact:sections.brief.fields.referralSource.label")}
        </label>
        <Select
          disabled={isPending}
          name="referralSource"
          onValueChange={
            (value) => {
              const parsed = z.enum(ReferralSource)
                .safeParse(value);
              const nextReferralSource = parsed.success ?
                parsed.data :
                undefined;

              configuratorSubmitDraftStore.setDraft(current => ({
                ...current,
                referralSource: nextReferralSource,
              }));
            }
          }
          surface="cockpit"
          value={draft.referralSource ?? ""}
        >
          <SelectTrigger id={referralSourceId}>
            <SelectValue placeholder={t("contact:sections.brief.fields.referralSource.placeholder")} />
          </SelectTrigger>
          <SelectContent aria-label={t("contact:sections.brief.fields.referralSource.label")}>
            {
              REFERRAL_SOURCE_ORDER.map(source => (
                <SelectItem key={source} value={source}>
                  {t(`contact:sections.brief.fields.referralSource.options.${source}`)}
                </SelectItem>
              ))
            }
          </SelectContent>
        </Select>
      </div>

      <button
        aria-controls={attachmentsId}
        aria-expanded={showAttachments}
        className="
          flex w-fit cursor-pointer items-center gap-2
          text-xs font-semibold text-cockpit-ink underline underline-offset-4
          hover:text-brand-bright
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright
          disabled:cursor-not-allowed disabled:opacity-60
        "
        disabled={isPending}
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
          checked={draft.nda}
          className="size-4 accent-brand-bright"
          disabled={isPending}
          onChange={
            (event) => {
              const nextNda = event.target.checked;

              configuratorSubmitDraftStore.setDraft(current => ({
                ...current,
                nda: nextNda,
              }));
            }
          }
          type="checkbox"
        />
        {t("configurator:receipt.ndaLabel")}
      </label>

      {
        emailError && (
          <div
            className="
              flex items-start gap-2 rounded-sm border
              border-error-400/50 bg-error-900/40 px-3 py-2 text-xs
              text-error-200
            "
            role="alert"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-error-400"
              strokeWidth={2}
            />
            <p>{t(`configurator:form.${validationSummaryKey}`)}</p>
          </div>
        )
      }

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
                  rel="noopener noreferrer"
                  target="_blank"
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
