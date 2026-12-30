import { ActionLabel } from "@components/ActionLabel";
import { AnimatedAlert } from "@components/Alert/AnimatedAlert";
import { FileUpload } from "@components/FileUpload";
import { Select } from "@components/Select/Select";
import { SelectContent } from "@components/Select/SelectContent";
import { SelectItem } from "@components/Select/SelectItem";
import { SelectTrigger } from "@components/Select/SelectTrigger";
import { SelectValue } from "@components/Select/SelectValue";
import { TextLink } from "@components/TextLink";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CooperationType,
  MAX_ATTACHMENT_SIZE_MB,
  MAX_ATTACHMENTS,
  MAX_DESCRIPTION_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_NDA_LENGTH,
  MAX_TOPIC_LENGTH,
  ReferralSource,
} from "@mileszko-landing-page/contact";
import { z } from "@mileszko-landing-page/contact/zod";
import {
  Alert,
  AlertDescription,
  Button,
  ButtonLoadingIndicator,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  TextArea,
} from "@mileszko-landing-page/ui";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type SubmitErrorHandler,
  type SubmitHandler,
  useForm,
} from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import {
  clearFormDraft,
  readFormDraft,
  writeFormDraft,
} from "../../../utils/formDraftStorage";
import { trackEvent } from "../../../utils/gtmUtils";
import {
  getHttpStatus,
  resolveSubmissionErrorKey,
} from "../../../utils/httpError";
import {
  serializeContactMessageFormData,
  useSendContactMessageMutation,
} from "../api";
import { REFERRAL_SOURCE_ORDER } from "../referralSource";

const CONTACT_DRAFT_KEY = "mileszko:contact-form-draft:v1";

const CONTACT_FIELD_ORDER = [
  "email",
  "topic",
  "description",
  "cooperation",
  "attachments",
  "nda",
  "referralSource",
] as const;

const contactDraftSchema = z.object({
  cooperation: z.enum(CooperationType)
    .optional(),
  description: z.string()
    .max(MAX_DESCRIPTION_LENGTH)
    .default(""),
  email: z.string()
    .max(MAX_EMAIL_LENGTH)
    .default(""),
  nda: z.string()
    .max(MAX_NDA_LENGTH)
    .default(""),
  referralSource: z.enum(ReferralSource)
    .optional(),
  topic: z.string()
    .max(MAX_TOPIC_LENGTH)
    .default(""),
});

const EMPTY_FORM_VALUES = {
  attachments: [] as File[],
  description: "",
  email: "",
  nda: "",
  topic: "",
};

const RequiredMark = () => (
  <span aria-hidden="true" className="ml-0.5 text-brand">
    *
  </span>
);

const ContactForm = () => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const formContainerRef = useRef<HTMLDivElement>(null);

  const cooperationOptions = useMemo(
    () => [
      {
        label: t("contact:sections.brief.fields.cooperation.options.0"),
        value: CooperationType.MVP_APP,
      },
      {
        label: t("contact:sections.brief.fields.cooperation.options.1"),
        value: CooperationType.APP_RESCUE,
      },
      {
        label: t("contact:sections.brief.fields.cooperation.options.2"),
        value: CooperationType.AI_AUTOMATION,
      },
      {
        label: t("contact:sections.brief.fields.cooperation.options.3"),
        value: CooperationType.APP_COST_AUDIT,
      },
      {
        label: t("contact:sections.brief.fields.cooperation.options.4"),
        value: CooperationType.TECH_ADVISORY,
      },
      {
        label: t("contact:sections.brief.fields.cooperation.options.5"),
        value: CooperationType.OTHER,
      },
    ],
    [t],
  );

  const referralSourceOptions = useMemo(
    () => REFERRAL_SOURCE_ORDER.map(source => ({
      label: t(`contact:sections.brief.fields.referralSource.options.${source}`),
      value: source,
    })),
    [t],
  );

  const formSchema = useMemo(
    () =>
      z.object({
        attachments: z.array(z.instanceof(File))
          .max(MAX_ATTACHMENTS),
        cooperation: z.enum(CooperationType)
          .optional(),
        description: z
          .string()
          .refine(
            value => value.trim().length > 0,
            t("contact:sections.brief.fields.description.validation.required"),
          )
          .max(
            MAX_DESCRIPTION_LENGTH,
            t(
              "contact:sections.brief.fields.description.validation.maxLength",
              { max: MAX_DESCRIPTION_LENGTH },
            ),
          ),
        email: z
          .email(t("contact:sections.brief.fields.email.validation.email"))
          .nonempty(t("contact:sections.brief.fields.email.validation.required"))
          .max(
            MAX_EMAIL_LENGTH,
            t(
              "contact:sections.brief.fields.email.validation.maxLength",
              { max: MAX_EMAIL_LENGTH },
            ),
          ),
        nda: z.string()
          .max(
            MAX_NDA_LENGTH,
            t(
              "contact:sections.brief.fields.nda.validation.maxLength",
              { max: MAX_NDA_LENGTH },
            ),
          )
          .optional(),
        referralSource: z.enum(ReferralSource)
          .optional(),
        topic: z
          .string()
          .refine(
            value => value.trim().length > 0,
            t("contact:sections.brief.fields.topic.validation.required"),
          )
          .max(
            MAX_TOPIC_LENGTH,
            t(
              "contact:sections.brief.fields.topic.validation.maxLength",
              { max: MAX_TOPIC_LENGTH },
            ),
          ),
      }),
    [t],
  );

  type FormType = z.infer<typeof formSchema>;

  const form = useForm<FormType>({
    criteriaMode: "all",
    defaultValues: EMPTY_FORM_VALUES,
    mode: "onChange",
    resolver: zodResolver(formSchema),
    shouldFocusError: false,
  });

  const {
    clearErrors,
    control,
    formState: {
      errors,
      isSubmitting,
      isValidating,
      submitCount,
    },
    handleSubmit,
    reset,
    setError,
    setFocus,
    subscribe,
  } = form;

  const [
    success,
    setSuccess,
  ] = useState<string | undefined>();
  const [
    invalidAttempt,
    setInvalidAttempt,
  ] = useState<{
    field: (typeof CONTACT_FIELD_ORDER)[number]
    id: number
  }>();

  useEffect(
    () => {
      const draft = readFormDraft(
        CONTACT_DRAFT_KEY,
        contactDraftSchema,
      );

      if (draft) {
        reset(
          {
            attachments: [],
            ...(draft.cooperation && { cooperation: draft.cooperation }),
            description: draft.description,
            email: draft.email,
            nda: draft.nda,
            ...(draft.referralSource && {
              referralSource: draft.referralSource,
            }),
            topic: draft.topic,
          },
          { keepDefaultValues: true },
        );
      }

      return subscribe({
        callback: ({ values }) => {
          const parsedCooperation = z.enum(CooperationType)
            .safeParse(values.cooperation);
          const cooperation = parsedCooperation.success ?
            parsedCooperation.data :
            undefined;
          const parsedReferralSource = z.enum(ReferralSource)
            .safeParse(values.referralSource);
          const referralSource = parsedReferralSource.success ?
            parsedReferralSource.data :
            undefined;
          const email = values.email;
          const topic = values.topic;
          const description = values.description;
          const nda = values.nda ?? "";
          const isEmpty =
            !cooperation &&
            !referralSource &&
            email.trim() === "" &&
            topic.trim() === "" &&
            description.trim() === "" &&
            nda.trim() === "";

          writeFormDraft(
            CONTACT_DRAFT_KEY,
            {
              cooperation,
              description,
              email,
              nda,
              referralSource,
              topic,
            },
            isEmpty,
          );
        },
        formState: { values: true },
      });
    },
    [
      reset,
      subscribe,
    ],
  );

  const { mutateAsync: sendContactMessage } = useSendContactMessageMutation();

  const onSubmit: SubmitHandler<FormType> = useCallback(
    async (data) => {
      setInvalidAttempt(undefined);
      setSuccess(undefined);
      clearErrors("root");

      try {
        await sendContactMessage(
          {
            body: {
              attachments: data.attachments,
              cooperation: data.cooperation ?? CooperationType.OTHER,
              description: data.description,
              email: data.email,
              nda: data.nda,
              ...(data.referralSource && {
                referralSource: data.referralSource,
              }),
              topic: data.topic,
            },
            bodySerializer: serializeContactMessageFormData,
          },
          {
            onSuccess: (response) => {
              if (response.messageDelivered) {
                clearFormDraft(CONTACT_DRAFT_KEY);
                reset(EMPTY_FORM_VALUES);
                trackEvent("generate_lead");
                setSuccess(t("contact:sections.brief.status.success"));
              }
              else {
                setError(
                  "root",
                  { message: t("contact:sections.brief.status.error") },
                );
              }
            },
          },
        );
      }
      catch (error) {
        const errorKey = resolveSubmissionErrorKey(getHttpStatus(error));

        setError(
          "root",
          { message: t(`contact:sections.brief.status.${errorKey}`) },
        );
      }
    },
    [
      clearErrors,
      reset,
      setError,
      sendContactMessage,
      t,
    ],
  );

  const handleInvalid: SubmitErrorHandler<FormType> = useCallback(
    (fieldErrors) => {
      const firstInvalidField = CONTACT_FIELD_ORDER.find(
        fieldName => Boolean(fieldErrors[fieldName]),
      );

      if (!firstInvalidField) {
        return;
      }

      setInvalidAttempt(current => ({
        field: firstInvalidField,
        id: (current?.id ?? 0) + 1,
      }));
    },
    [],
  );

  useEffect(
    () => {
      if (!invalidAttempt || isSubmitting) {
        return;
      }

      const selector = `[data-field="${CSS.escape(invalidAttempt.field)}"]`;
      const fieldContainer = formContainerRef.current?.querySelector<
        HTMLElement
      >(selector);

      if (!fieldContainer) {
        setFocus(invalidAttempt.field);
        return;
      }

      const prefersReducedMotion = globalThis.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      fieldContainer.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });

      const focusTarget = fieldContainer.querySelector<HTMLElement>(
        'input:not([type="hidden"]), textarea, button[role="combobox"]',
      );

      focusTarget?.focus({ preventScroll: true });
    },
    [
      invalidAttempt,
      isSubmitting,
      setFocus,
    ],
  );

  const hasValidationErrors = submitCount > 0 &&
    CONTACT_FIELD_ORDER.some(fieldName => Boolean(errors[fieldName]));

  return (
    <div ref={formContainerRef}>
      <Form
        {...form}
        onSubmit={
          handleSubmit(
            onSubmit,
            handleInvalid,
          )
        }
      >
        <p className="text-xs text-ink-muted">
          {t("contact:sections.brief.requiredLegend")}
        </p>

        <FormField
          control={control}
          name="email"
          render={
            ({ field }) => (
              <FormItem
                className="scroll-mt-28"
                data-field="email"
              >
                <FormLabel>
                  {t("contact:sections.brief.fields.email.label")}
                  <RequiredMark />
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    aria-required="true"
                    placeholder={t("contact:sections.brief.fields.email.placeholder")}
                    type="email"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )
          }
        />
        <FormField
          control={control}
          name="topic"
          render={
            ({ field }) => (
              <FormItem
                className="scroll-mt-28"
                data-field="topic"
              >
                <FormLabel>
                  {t("contact:sections.brief.fields.topic.label")}
                  <RequiredMark />
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    aria-required="true"
                    placeholder={t("contact:sections.brief.fields.topic.placeholder")}
                    type="text"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )
          }
        />
        <FormField
          control={control}
          name="description"
          render={
            ({ field }) => (
              <FormItem
                className="scroll-mt-28"
                data-field="description"
              >
                <FormLabel>
                  {t("contact:sections.brief.fields.description.label")}
                  <RequiredMark />
                </FormLabel>
                <FormControl>
                  <TextArea
                    {...field}
                    aria-required="true"
                    placeholder={t("contact:sections.brief.fields.description.placeholder")}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )
          }
        />
        <FormField
          control={control}
          name="cooperation"
          render={
            ({ field }) => (
              <FormItem
                className="scroll-mt-28"
                data-field="cooperation"
              >
                <FormLabel>
                  {t("contact:sections.brief.fields.cooperation.label")}
                </FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={
                    field.value ?? ""
                  }
                >
                  <FormControl>
                    <SelectTrigger
                      aria-label={t("contact:sections.brief.fields.cooperation.placeholder")}
                      name={field.name}
                      ref={field.ref}
                    >
                      <SelectValue placeholder={t("contact:sections.brief.fields.cooperation.placeholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent aria-label={t("contact:sections.brief.fields.cooperation.label")}>
                    {
                      cooperationOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )
          }
        />
        <FormField
          control={control}
          name="attachments"
          render={
            ({ field }) => (
              <FormItem
                className="scroll-mt-28"
                data-field="attachments"
              >
                <FormLabel>{t("contact:sections.brief.fields.attachments.label")}</FormLabel>
                <FormControl>
                  <FileUpload
                    description={
                      `${t(
                        "contact:sections.brief.fields.attachments.description",
                        {
                          maxFiles: MAX_ATTACHMENTS,
                          maxSizeMb: MAX_ATTACHMENT_SIZE_MB,
                        },
                      )} ${t("common:attachments.warning")}`
                    }
                    onFilesChange={field.onChange}
                    placeholder={t("contact:sections.brief.fields.attachments.placeholder")}
                    value={field.value}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )
          }
        />
        <FormField
          control={control}
          name="nda"
          render={
            ({ field }) => (
              <FormItem
                className="scroll-mt-28"
                data-field="nda"
              >
                <FormLabel>{t("contact:sections.brief.fields.nda.label")}</FormLabel>
                <FormControl>
                  <TextArea {...field} placeholder={t("contact:sections.brief.fields.nda.placeholder")} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )
          }
        />
        <FormField
          control={control}
          name="referralSource"
          render={
            ({ field }) => (
              <FormItem
                className="scroll-mt-28"
                data-field="referralSource"
              >
                <FormLabel>
                  {t("contact:sections.brief.fields.referralSource.label")}
                </FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? ""}
                >
                  <FormControl>
                    <SelectTrigger
                      aria-label={t("contact:sections.brief.fields.referralSource.placeholder")}
                      name={field.name}
                      ref={field.ref}
                    >
                      <SelectValue placeholder={t("contact:sections.brief.fields.referralSource.placeholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent aria-label={t("contact:sections.brief.fields.referralSource.label")}>
                    {
                      referralSourceOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )
          }
        />

        {
          hasValidationErrors && (
            <Alert closeable={false} variant="error">
              <AlertDescription>
                {t("contact:sections.brief.status.validationSummary")}
              </AlertDescription>
            </Alert>
          )
        }

        <AnimatedAlert
          closeLabel={t("common:alert.closeButtonTitle")}
          isVisible={!!errors.root}
          onClose={
            () => {
              clearErrors("root");
            }
          }
          variant="error"
        >
          <AlertDescription>{errors.root?.message}</AlertDescription>
        </AnimatedAlert>

        <AnimatedAlert
          closeLabel={t("common:alert.closeButtonTitle")}
          isVisible={!!success}
          onClose={
            () => {
              setSuccess(undefined);
            }
          }
          variant="success"
        >
          <AlertDescription>{success}</AlertDescription>
        </AnimatedAlert>

        <div className="
          flex flex-col items-stretch gap-2
          sm:items-start
        "
        >
          <Button
            className="
              w-full
              sm:w-auto
            "
            disabled={isValidating}
            isLoading={isSubmitting}
            size="lg"
            type="submit"
            variant="cta-primary"
          >
            <ActionLabel>{t("contact:sections.brief.submit.title")}</ActionLabel>
            <ButtonLoadingIndicator />
          </Button>
          <p className="text-xs text-ink-muted">
            {t("contact:sections.brief.submit.description")}
          </p>
        </div>

        <p className="text-xs leading-relaxed text-ink-muted">
          <Trans
            components={
              {
                privacyPolicyLink: (
                  <TextLink
                    href={t("paths:privacyPolicy")}
                    rel="noopener noreferrer"
                    target="_blank"
                  />
                ),
              }
            }
            i18nKey="contact:sections.brief.privacyNotice"
            t={t}
          />
        </p>
      </Form>
    </div>
  );
};

export { ContactForm };
