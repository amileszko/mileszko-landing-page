import { type TrackId } from "./index";

type ConfiguratorCooperation =
  | "AI_AUTOMATION" |
  "APP_COST_AUDIT" |
  "APP_RESCUE" |
  "MVP_APP" |
  "TECH_ADVISORY";

const TRACK_COOPERATION: Record<TrackId, ConfiguratorCooperation> = {
  advisory: "TECH_ADVISORY",
  ai: "AI_AUTOMATION",
  audit: "APP_COST_AUDIT",
  mvp: "MVP_APP",
  rescue: "APP_RESCUE",
};

export { type ConfiguratorCooperation, TRACK_COOPERATION };
