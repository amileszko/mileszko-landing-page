import {
  type AdminConfigurationSummary,
} from "@mileszko-landing-page/admin-contract";

import { isSafeConfiguratorResumeUrl } from "./resumeUrl";

interface ConfigurationDossierView {
  contextText?: string
  extraNote?: string
  lineItems: ConfigurationLineItem[]
  moduleCode?: string
  moduleTitle?: string
  resumeUrl?: string
  safeStart?: string
  summary?: ConfigurationSummaryView
}

interface ConfigurationLineItem {
  id?: string
  label: string
  priceDeltaLabel: string
}

interface ConfigurationSummaryView {
  opex?: string
  timeline?: string
  total: string
}

const buildConfigurationDossier = (
  configuration: AdminConfigurationSummary | undefined,
  websiteOrigin: string,
): ConfigurationDossierView | undefined => {
  if (
    !configuration ||
    (!configuration.moduleTitle && !configuration.totalLabel)
  ) {
    return undefined;
  }

  const dossier: ConfigurationDossierView = {
    lineItems: configuration.lineItems.map(item => ({
      ...(item.id && { id: item.id }),
      label: item.label,
      priceDeltaLabel: item.priceDeltaLabel,
    })),
  };

  if (configuration.moduleCode) {
    dossier.moduleCode = configuration.moduleCode;
  }

  if (configuration.moduleTitle) {
    dossier.moduleTitle = configuration.moduleTitle;
  }

  if (configuration.contextItems.length > 0) {
    dossier.contextText = configuration.contextItems.join(" • ");
  }

  if (configuration.totalLabel) {
    dossier.summary = {
      total: configuration.totalLabel,
      ...(configuration.timelineLabel && {
        timeline: configuration.timelineLabel,
      }),
      ...(configuration.opexLabel && {
        opex: configuration.opexLabel,
      }),
    };
  }

  if (configuration.safeStartLabel) {
    dossier.safeStart = configuration.safeStartLabel;
  }

  if (configuration.extraNoteLabel) {
    dossier.extraNote = configuration.extraNoteLabel;
  }

  if (
    configuration.resumeUrl &&
    isSafeConfiguratorResumeUrl(
      configuration.resumeUrl,
      websiteOrigin,
    )
  ) {
    dossier.resumeUrl = configuration.resumeUrl;
  }

  return dossier;
};

export {
  buildConfigurationDossier,
  type ConfigurationDossierView,
};
