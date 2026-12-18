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
} from "@mileszko-landing-page/contact";
import {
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
import { useCallback, useMemo, useState } from "react";
import { type SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";
import { z } from "zod";

import { trackEvent } from "../../../utils/gtmUtils";
import {
  getHttpStatus,
  resolveSubmissionErrorKey,
} from "../../../utils/httpError";
import {
  serializeContactMessageFormData,
  useSendContactMessageMutation,
} from "../api";

const ContactForm = () => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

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

  const formSchema = useMemo(
    () =>
      z.object({
        attachments: z.array(z.instanceof(File))
          .max(MAX_ATTACHMENTS),
        cooperation: z.enum(
          CooperationType,
          t("contact:sections.brief.fields.cooperation.validation.required"),
        ),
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
    defaultValues: {
      attachments: [],
      description: "",
      email: "",
      nda: "",
      topic: "",
    },
    mode: "onChange",
    resolver: zodResolver(formSchema),
  });

  const {
    clearErrors,
    control,
    formState: {
      errors,
      isSubmitting,
      isValidating,
    },
    handleSubmit,
    setError,
  } = form;

  const [
    success,
    setSuccess,
  ] = useState<string | undefined>();

  const { mutateAsync: sendContactMessage } = useSendContactMessageMutation();

  const onSubmit: SubmitHandler<FormType> = useCallback(
    async (data) => {
      setSuccess(undefined);
      clearErrors("root");

      try {
        await sendContactMessage(
          {
            body: {
              attachments: data.attachments,
              cooperation: data.cooperation,
              description: data.description,
              email: data.email,
              nda: data.nda,
              topic: data.topic,
            },
            bodySerializer: serializeContactMessageFormData,
          },
          {
            onSuccess: (data) => {
              if (data.messageDelivered) {
                form.reset();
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
      form,
      setError,
      sendContactMessage,
      t,
    ],
  );

  return (
    <Form {...form} onSubmit={handleSubmit(onSubmit)}>

      <FormField
        control={control}
        name="email"
        render={
          ({ field }) => (
            <FormItem>
              <FormLabel>{t("contact:sections.brief.fields.email.label")}</FormLabel>
              <FormControl>
                <Input {...field} placeholder={t("contact:sections.brief.fields.email.placeholder")} type="email" />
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
            <FormItem>
              <FormLabel>{t("contact:sections.brief.fields.topic.label")}</FormLabel>
              <FormControl>
                <Input {...field} placeholder={t("contact:sections.brief.fields.topic.placeholder")} type="text" />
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
            <FormItem>
              <FormLabel>{t("contact:sections.brief.fields.description.label")}</FormLabel>
              <FormControl>
                <TextArea {...field} placeholder={t("contact:sections.brief.fields.description.placeholder")} />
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
            <FormItem>
              <FormLabel>{t("contact:sections.brief.fields.cooperation.label")}</FormLabel>
              <Select
                onValueChange={field.onChange}
                value={
                  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- react-hook-form leaves the value undefined until a choice is made
                  field.value ?? ""
                }
              >
                <FormControl>
                  <SelectTrigger aria-label={t("contact:sections.brief.fields.cooperation.placeholder")}>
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
            <FormItem>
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
            <FormItem>
              <FormLabel>{t("contact:sections.brief.fields.nda.label")}</FormLabel>
              <FormControl>
                <TextArea {...field} placeholder={t("contact:sections.brief.fields.nda.placeholder")} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )
        }
      />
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
                <TextLink href={t("paths:privacyPolicy")} />
              ),
            }
          }
          i18nKey="contact:sections.brief.privacyNotice"
          t={t}
        />
      </p>
    </Form>
  );
};

export { ContactForm };
