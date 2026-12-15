import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  TextArea,
} from "@mileszko-landing-page/ui";
import { type JSX } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useLoginConfigQuery } from "../../auth/api/useLoginConfigQuery";
import { useReplyMutation } from "../api/useReplyMutation";
import {
  resolveReplyMaxLength,
  useReplyFormSchema,
} from "./useReplyFormSchema";

interface ReplyFormProps {
  isHidden: boolean
  messageId: string | undefined
  onStatusChange: (status: string) => void
}

interface ReplyFormValues {
  text: string
}

const ReplyForm = ({
  isHidden,
  messageId,
  onStatusChange,
}: ReplyFormProps): JSX.Element => {
  const { t } = useTranslation();
  const loginConfig = useLoginConfigQuery();
  const maxReplyLength = resolveReplyMaxLength(
    loginConfig.data?.maxReplyLength,
  );
  const replyFormSchema = useReplyFormSchema(maxReplyLength);
  const form = useForm<ReplyFormValues>({
    defaultValues: { text: "" },
    resolver: zodResolver(replyFormSchema),
  });
  const replyMutation = useReplyMutation();

  const onSubmit = (values: ReplyFormValues) => {
    if (messageId === undefined) {
      return;
    }

    onStatusChange(t("message:replySending"));
    replyMutation.mutate(
      {
        messageId,
        text: values.text,
      },
      {
        onError: (error) => {
          onStatusChange(error.message);
        },
        onSuccess: () => {
          form.reset();
          onStatusChange(t("message:replySent"));
        },
      },
    );
  };

  return (
    <FormProvider {...form}>
      <form
        className={
          isHidden ?
            "hidden" :
            `
              mt-5 flex flex-col gap-2 border-t
              border-border pt-5
            `
        }
        data-testid="reply-form"
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="text"
          render={
            ({ field }) => (
              <FormItem>
                <FormLabel>
                  {t("message:replyLabel")}
                </FormLabel>
                <FormControl>
                  <TextArea
                    {...field}
                    aria-required="true"
                    disabled={replyMutation.isPending}
                    maxLength={maxReplyLength}
                    required
                    rows={6}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )
          }
        />
        <Button
          disabled={replyMutation.isPending}
          isLoading={replyMutation.isPending}
          type="submit"
          variant="cta-primary"
        >
          {t("message:sendReply")}
        </Button>
      </form>
    </FormProvider>
  );
};

export { ReplyForm };
