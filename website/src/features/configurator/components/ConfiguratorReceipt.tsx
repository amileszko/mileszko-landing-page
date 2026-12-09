import {
  ActionLabel,
  Button,
  ButtonLoadingIndicator,
  CockpitPanel,
  Input,
  Link,
  TextArea,
  TextLink,
} from "@components";
import { FileUpload } from "@components/FileUpload";
import { Check, Copy, Paperclip, X } from "lucide-react";
import { useId, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  MAX_ATTACHMENT_SIZE_MB,
  MAX_ATTACHMENTS,
  MAX_DESCRIPTION_LENGTH,
} from "../../../constants/contact";
import { trackBookCallClick, trackEvent } from "../../../utils/gtmUtils";
import {
  serializeContactMessageFormData,
  useSendContactMessageMutation,
} from "../../contact/api";
import { TRACK_COOPERATION } from "../cooperation";
import {
  buildConfiguratorResumePath,
  type ConfiguratorState,
  type ConfiguratorSummary,
  SAFE_START_LABELS,
} from "../index";
import { canRemoveLineItem } from "../state";

interface ConfiguratorReceiptProps {
  className?: string
  onRemoveLineItem: (optionId: string) => void
  onToggleSafeStart: () => void
  showTab?: boolean
  state: ConfiguratorState
  summary: ConfiguratorSummary
}

type CopyStatus = "copied" | "error" | "idle";
type FormStatus = "error" | "idle" | "success";

interface StatusNotice {
  copy: CopyStatus
  form: FormStatus
  stateKey: string
}

const ConfiguratorReceipt = ({
  className,
  onRemoveLineItem,
  onToggleSafeStart,
  showTab = true,
  state,
  summary,
}: ConfiguratorReceiptProps) => {
  type EmailError = "emailInvalid" | "emailRequired";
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
  const stateKey = JSON.stringify(state);
  const [notice, setNotice] = useState<StatusNotice>({
    copy: "idle",
    form: "idle",
    stateKey,
  });
  const attachmentsId = useId();
  const emailErrorId = useId();
  const cooperation = TRACK_COOPERATION[state.t];
  const copyStatus = notice.stateKey === stateKey ? notice.copy : "idle";
  const formStatus = notice.stateKey === stateKey ? notice.form : "idle";

  const setNoticeForState = (
    patch: Partial<Pick<StatusNotice, "copy" | "form">>,
  ): void => {
    setNotice(current => ({
      copy: current.stateKey === stateKey ? current.copy : "idle",
      form: current.stateKey === stateKey ? current.form : "idle",
      ...patch,
      stateKey,
    }));
  };

  const safeStartLabel = state.t === "mvp" ?
    SAFE_START_LABELS.mvp :
    (state.t === "rescue" ? SAFE_START_LABELS.rescue : undefined);
  const safeStartChecked = state.t === "mvp" ?
    state.safeStart :
    (state.t === "rescue" && state.startMode === "diag_first");

  const handleCopyLink = async () => {
    try {
      const url = new URL(
        buildConfiguratorResumePath(state),
        globalThis.location.origin,
      );

      await navigator.clipboard.writeText(url.href);
      setNoticeForState({ copy: "copied" });
      trackEvent(
        "configurator_share_copy",
        {
          cooperation,
          form_type: "configurator",
        },
      );
    }
    catch {
      setNoticeForState({ copy: "error" });
    }
  };

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNoticeForState({ form: "idle" });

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

    if (!emailInput.validity.valid) {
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
        setNoticeForState({ form: "success" });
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
        setNoticeForState({ form: "error" });
      }
    }
    catch {
      setNoticeForState({ form: "error" });
    }
  };

  return (
    <CockpitPanel
      className={className}
      tab={showTab ? t("configurator:receipt.title") : undefined}
    >
      <div className="flex flex-col gap-1">
        <p className="
          font-mono text-xs font-semibold tracking-wider text-brand-bright
          uppercase
        "
        >
          {summary.moduleCode}
        </p>
        <h2 className="font-heading text-h4 font-semibold text-cockpit-ink">
          {summary.moduleTitle}
        </h2>
      </div>

      <ul className="mt-4 flex flex-col">
        {
          summary.lineItems.map(item => (
            <li
              className="
                flex items-start justify-between gap-3 border-b
                border-cockpit-border py-2.5
                last:border-b-0
              "
              key={item.id}
            >
              <span className="text-sm leading-5 text-cockpit-ink">
                {item.label}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-xs text-cockpit-muted">
                  {item.priceDeltaLabel}
                </span>
                {
                  canRemoveLineItem(state, item.id) && (
                    <button
                      aria-label={`${t("configurator:receipt.remove")}: ${item.label}`}
                      className="
                        inline-flex size-6 cursor-pointer items-center justify-center
                        rounded-sm text-cockpit-muted transition-colors
                        hover:text-brand-bright
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright
                      "
                      onClick={
                        () => {
                          onRemoveLineItem(item.id);
                        }
                      }
                      type="button"
                    >
                      <X aria-hidden="true" className="size-3.5" strokeWidth={2} />
                    </button>
                  )
                }
              </span>
            </li>
          ))
        }
      </ul>

      {
        summary.contextItems.length > 0 && (
          <div className="mt-4">
            <p className="font-mono text-xs tracking-wider text-cockpit-muted uppercase">
              {t("configurator:receipt.context")}
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {
                summary.contextItems.map(item => (
                  <li
                    className="
                      rounded-sm border border-cockpit-border bg-cockpit-card px-2.5
                      py-1 text-xs text-cockpit-ink
                    "
                    key={item}
                  >
                    {item}
                  </li>
                ))
              }
            </ul>
          </div>
        )
      }

      <div className="
        mt-4 flex flex-col gap-3 border-t
        border-dashed border-cockpit-border pt-4
      "
      >
        <div>
          <p className="font-mono text-xs tracking-wider text-cockpit-muted uppercase">
            {t("configurator:receipt.investment")}
          </p>
          <p className="mt-1 font-heading text-h3 font-semibold text-cockpit-ink">
            {summary.totalLabel}
          </p>
        </div>
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
          <dt className="text-cockpit-muted">
            {t("configurator:receipt.timeline")}
          </dt>
          <dd className="text-right text-cockpit-ink">
            {summary.timelineLabel}
          </dd>
          {
            summary.opexLabel && (
              <>
                <dt className="text-cockpit-muted">
                  {t("configurator:receipt.opex")}
                </dt>
                <dd className="text-right text-cockpit-ink">
                  {summary.opexLabel}
                </dd>
              </>
            )
          }
        </dl>
      </div>

      {
        safeStartLabel && (
          <label className="
            mt-4 flex cursor-pointer items-start gap-3
            rounded-sm border border-cockpit-border bg-cockpit-card p-3
            text-xs leading-5 text-cockpit-muted
          "
          >
            <input
              checked={safeStartChecked}
              className="mt-0.5 size-4 shrink-0 accent-brand-bright"
              onChange={onToggleSafeStart}
              type="checkbox"
            />
            <span>{safeStartLabel}</span>
          </label>
        )
      }

      {
        summary.extraNoteLabel && (
          <p className="mt-3 text-xs leading-5 text-cockpit-muted">
            {summary.extraNoteLabel}
          </p>
        )
      }

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          onClick={handleCopyLink}
          size="sm"
          type="button"
          variant="cta-cockpit-secondary"
        >
          {
            copyStatus === "copied" ?
              <Check aria-hidden="true" className="size-4" strokeWidth={2} /> :
              <Copy aria-hidden="true" className="size-4" strokeWidth={2} />
          }
          {
            copyStatus === "copied" ?
              t("configurator:receipt.copied") :
              t("configurator:receipt.copyLink")
          }
        </Button>
        <p
          aria-live="polite"
          className="text-xs text-cockpit-muted"
          role="status"
        >
          {
            copyStatus === "error" &&
            t("configurator:receipt.copyError")
          }
        </p>
      </div>

      <form
        className="mt-6 flex flex-col gap-3"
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
              min-h-24 border-cockpit-border bg-cockpit-card text-cockpit-ink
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
                {t("configurator:receipt.attachmentsWarning")}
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
              {t("configurator:form.submitError")}
            </p>
          )
        }

        <p className="text-xs leading-5 text-cockpit-muted">
          {t("configurator:receipt.disclaimer")}
        </p>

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
    </CockpitPanel>
  );
};

export { ConfiguratorReceipt };
