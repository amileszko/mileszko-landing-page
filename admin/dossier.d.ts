interface AdminConfigurationCopy {
  configurationContext: string
  configurationHeading: string
  configurationOpenLink: string
  configurationOpex: string
  configurationSafeStart: string
  configurationTimeline: string
  configurationTotal: string
}

interface AdminConfigurationLineItem {
  id?: string
  label?: string
  priceDeltaLabel?: string
}

interface AdminConfigurationSummary {
  contextItems?: string[]
  extraNoteLabel?: string
  lineItems?: AdminConfigurationLineItem[]
  moduleCode?: string
  moduleTitle?: string
  opexLabel?: string
  resumeUrl?: string
  safeStartLabel?: string
  timelineLabel?: string
  totalLabel?: string
}

declare const isSafeConfiguratorResumeUrl: (value: string) => boolean;

declare const renderConfiguration: (
  container: Element,
  configuration: AdminConfigurationSummary | undefined,
  copy: AdminConfigurationCopy,
) => void;

export {
  isSafeConfiguratorResumeUrl,
  renderConfiguration,
};
