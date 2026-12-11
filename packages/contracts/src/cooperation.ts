enum CooperationType {
  AI_AUTOMATION = "AI_AUTOMATION",
  APP_COST_AUDIT = "APP_COST_AUDIT",
  APP_RESCUE = "APP_RESCUE",
  MVP_APP = "MVP_APP",
  OTHER = "OTHER",
  TECH_ADVISORY = "TECH_ADVISORY",
}

const COOPERATION_TYPES = [
  CooperationType.MVP_APP,
  CooperationType.AI_AUTOMATION,
  CooperationType.APP_RESCUE,
  CooperationType.APP_COST_AUDIT,
  CooperationType.TECH_ADVISORY,
  CooperationType.OTHER,
] as const;

const LEGACY_COOPERATION_TYPES = [
  "AUDIT",
  "MENTORING",
  "MVP",
  "REFACTORING",
] as const;

export {
  COOPERATION_TYPES,
  CooperationType,
  LEGACY_COOPERATION_TYPES,
};
