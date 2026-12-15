import { CooperationType } from "@mileszko-landing-page/contact";

import { type TrackId } from "./index";

type ConfiguratorCooperation = Exclude<
  CooperationType,
  CooperationType.OTHER
>;

const TRACK_COOPERATION: Record<TrackId, ConfiguratorCooperation> = {
  advisory: CooperationType.TECH_ADVISORY,
  ai: CooperationType.AI_AUTOMATION,
  audit: CooperationType.APP_COST_AUDIT,
  mvp: CooperationType.MVP_APP,
  rescue: CooperationType.APP_RESCUE,
};

export { type ConfiguratorCooperation, TRACK_COOPERATION };
