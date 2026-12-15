import { z } from "./zod";

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const optionalDisplayText = z.unknown()
  .optional()
  .transform(value => (isNonEmptyString(value) ? value : undefined));

const lineItemSchema = z.object({
  id: z.string()
    .optional(),
  label: z.string()
    .refine(isNonEmptyString),
  priceDeltaLabel: z.string()
    .refine(isNonEmptyString),
});

const adminConfigurationSummarySchema = z.object({
  contextItems: z.unknown()
    .optional()
    .transform(value => (
      Array.isArray(value) ? value.filter(isNonEmptyString) : []
    )),
  extraNoteLabel: optionalDisplayText,
  lineItems: z.unknown()
    .optional()
    .transform(value => (
      Array.isArray(value) ?
        value.flatMap((item) => {
          const parsed = lineItemSchema.safeParse(item);

          return parsed.success ? [parsed.data] : [];
        }) :
        []
    )),
  moduleCode: optionalDisplayText,
  moduleTitle: optionalDisplayText,
  opexLabel: optionalDisplayText,
  resumeUrl: optionalDisplayText,
  safeStartLabel: optionalDisplayText,
  timelineLabel: optionalDisplayText,
  totalLabel: optionalDisplayText,
});

type AdminConfigurationSummary = z.output<
  typeof adminConfigurationSummarySchema
>;

export {
  type AdminConfigurationSummary,
  adminConfigurationSummarySchema,
};
