import {
  MAX_DESCRIPTION_LENGTH,
  MAX_EMAIL_LENGTH,
  ReferralSource,
} from "@mileszko-landing-page/contact";
import { z } from "@mileszko-landing-page/contact/zod";

import { createFormDraftStore } from "../../utils/formDraftStorage";
import { type ConfiguratorState, ConfiguratorStateSchema } from "./index";

const CONFIGURATOR_STATE_DRAFT_KEY = "mileszko:configurator-state-draft:v1";
const CONFIGURATOR_SUBMIT_DRAFT_KEY = "mileszko:configurator-submit-draft:v1";

const configuratorSubmitDraftSchema = z.object({
  email: z.string()
    .max(MAX_EMAIL_LENGTH)
    .default(""),
  nda: z.boolean()
    .default(false),
  note: z.string()
    .max(MAX_DESCRIPTION_LENGTH)
    .default(""),
  referralSource: z.enum(ReferralSource)
    .optional(),
});

type ConfiguratorSubmitDraft = z.infer<typeof configuratorSubmitDraftSchema>;

const EMPTY_CONFIGURATOR_SUBMIT_DRAFT: ConfiguratorSubmitDraft = {
  email: "",
  nda: false,
  note: "",
  referralSource: undefined,
};

const configuratorStateDraftSchema =
  ConfiguratorStateSchema as unknown as z.ZodType<ConfiguratorState>;

const configuratorStateDraftStore = createFormDraftStore<
  ConfiguratorState | undefined
>(
  CONFIGURATOR_STATE_DRAFT_KEY,
  configuratorStateDraftSchema,
  undefined,
  state => state === undefined,
);

const configuratorSubmitDraftStore = createFormDraftStore(
  CONFIGURATOR_SUBMIT_DRAFT_KEY,
  configuratorSubmitDraftSchema,
  EMPTY_CONFIGURATOR_SUBMIT_DRAFT,
  draft =>
    draft.email.trim() === "" &&
    draft.note.trim() === "" &&
    !draft.nda &&
    !draft.referralSource,
);

export {
  configuratorStateDraftStore,
  configuratorSubmitDraftStore,
};
