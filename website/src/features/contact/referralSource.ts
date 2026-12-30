import { ReferralSource } from "@mileszko-landing-page/contact";

const REFERRAL_SOURCE_ORDER = [
  ReferralSource.SEARCH,
  ReferralSource.AI_ASSISTANT,
  ReferralSource.LINKEDIN,
  ReferralSource.COMMUNITY,
  ReferralSource.DIRECTORY,
  ReferralSource.REFERRAL,
  ReferralSource.OTHER,
] as const;

export { REFERRAL_SOURCE_ORDER };
