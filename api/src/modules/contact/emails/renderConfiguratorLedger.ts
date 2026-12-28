import {
  assertSafeConfiguratorResumeUrl,
  type ComputedConfigurationSummary,
} from "@mileszko-landing-page/configuration";

import { guardEscapedEmailHtml } from "./autoLinkGuard";
import emailCopy from "./i18n/pl.json";

const CONFIGURATOR_LEDGER_PLACEHOLDER = "__CONFIGURATOR_LEDGER__";

interface RenderedConfiguratorLedger {
  html: string
  text: string
}

const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");

const escapeLedgerText = (value: string): string =>
  guardEscapedEmailHtml(escapeHtml(value));

const getLedgerKicker = (summary: ComputedConfigurationSummary): string =>
  emailCopy.ledger.kicker
    .split("{{moduleCode}}")
    .join(summary.moduleCode);

const renderLineItemsHtml = (
  summary: ComputedConfigurationSummary,
): string => {
  if (summary.lineItems.length === 0) {
    return "";
  }

  const rows = summary.lineItems
    .map(item => `
      <tr>
        <td class="email-text no-autolink" style="padding:10px 0 0;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.5;color:#0A1314;">${escapeLedgerText(item.label)}</td>
        <td align="right" class="email-text no-autolink" style="padding:10px 0 0 16px;font-family:'JetBrains Mono','Courier New',monospace;font-size:12px;line-height:1.5;color:#0A1314;white-space:nowrap;">${escapeLedgerText(item.priceDeltaLabel)}</td>
      </tr>`)
    .join("");

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-ledger-divider" style="margin-top:20px;border-top:1px solid #E4E4DD;">
      <tbody>${rows}</tbody>
    </table>`;
};

const renderContextHtml = (
  summary: ComputedConfigurationSummary,
): string => {
  if (summary.contextItems.length === 0) {
    return "";
  }

  return `
    <p class="email-muted" style="margin:16px 0 0;font-family:'JetBrains Mono','Courier New',monospace;font-size:11px;line-height:1.4;letter-spacing:0.08em;text-transform:uppercase;color:#5F6B69;">${escapeHtml(emailCopy.ledger.context)}</p>
    <p class="email-text no-autolink" style="margin:4px 0 0;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.5;color:#0A1314;">${summary.contextItems.map(item => escapeLedgerText(item))
      .join(" • ")}</p>`;
};

const renderOptionalRowsHtml = (
  summary: ComputedConfigurationSummary,
): string => {
  const timelineRow = `
    <tr>
      <td class="email-muted" style="padding:12px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#5F6B69;">${escapeHtml(emailCopy.ledger.timeline)}</td>
      <td align="right" class="email-text no-autolink" style="padding:12px 0 0 16px;font-family:'JetBrains Mono','Courier New',monospace;font-size:12px;line-height:1.5;color:#0A1314;">${escapeLedgerText(summary.timelineLabel)}</td>
    </tr>`;
  const opexRow = summary.opexLabel ?
    `
    <tr>
      <td class="email-muted" style="padding:8px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#5F6B69;">${escapeHtml(emailCopy.ledger.opex)}</td>
      <td align="right" class="email-text no-autolink" style="padding:8px 0 0 16px;font-family:'JetBrains Mono','Courier New',monospace;font-size:12px;line-height:1.5;color:#0A1314;">${escapeLedgerText(summary.opexLabel)}</td>
    </tr>` :
    "";

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tbody>${timelineRow}${opexRow}</tbody>
    </table>`;
};

const renderNotesHtml = (
  summary: ComputedConfigurationSummary,
): string => {
  const parts: string[] = [];

  if (summary.safeStartLabel) {
    parts.push(`
      <p class="email-ledger-note no-autolink" style="margin:16px 0 0;padding:12px;background-color:#FFFFFF;border:1px solid #E4E4DD;border-radius:4px;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.5;color:#0A1314;">
        <strong>${escapeHtml(emailCopy.ledger.safeStart)}:</strong> ${escapeLedgerText(summary.safeStartLabel)}
      </p>`);
  }

  if (summary.extraNoteLabel) {
    parts.push(`
      <p class="email-muted no-autolink" style="margin:12px 0 0;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.5;color:#5F6B69;">${escapeLedgerText(summary.extraNoteLabel)}</p>`);
  }

  return parts.join("");
};

const renderConfiguratorLedgerHtml = (
  summary: ComputedConfigurationSummary,
): string => {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-ledger" style="background-color:#F5F5F1;border:1px solid #D6D6CE;border-radius:4px;">
      <tbody>
        <tr>
          <td class="email-ledger-cell" style="padding:24px;">
            <p class="email-accent no-autolink" style="margin:0;font-family:'JetBrains Mono','Courier New',monospace;font-size:11px;line-height:1.4;letter-spacing:0.08em;text-transform:uppercase;color:#0F766E;">${escapeLedgerText(getLedgerKicker(summary))}</p>
            <p class="email-heading no-autolink" style="margin:8px 0 0;font-family:Inter,Arial,sans-serif;font-size:20px;line-height:1.3;font-weight:600;color:#0A1314;">${escapeLedgerText(summary.moduleTitle)}</p>
            ${renderLineItemsHtml(summary)}
            ${renderContextHtml(summary)}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-ledger-divider" style="margin-top:20px;border-top:1.5px dashed #D6D6CE;">
              <tbody>
                <tr>
                  <td class="email-muted" style="padding:16px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#5F6B69;">${escapeHtml(emailCopy.ledger.total)}</td>
                </tr>
                <tr>
                  <td class="email-heading no-autolink" style="padding:4px 0 0;font-family:'JetBrains Mono','Courier New',monospace;font-size:20px;line-height:1.3;font-weight:600;color:#0A1314;">${escapeLedgerText(summary.totalLabel)}</td>
                </tr>
              </tbody>
            </table>
            ${renderOptionalRowsHtml(summary)}
            ${renderNotesHtml(summary)}
            <p class="email-muted no-autolink" style="margin:20px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.6;color:#5F6B69;">${escapeLedgerText(emailCopy.ledger.disclaimer)}</p>
            <p style="margin:12px 0 0;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.5;">
              <a class="email-link" href="${escapeHtml(summary.resumeUrl)}" style="color:#0F766E;text-decoration:underline;">${escapeHtml(emailCopy.ledger.openLink)} &rarr;</a>
            </p>
          </td>
        </tr>
      </tbody>
    </table>`;
};

const renderConfiguratorLedgerText = (
  summary: ComputedConfigurationSummary,
): string => {
  const lines = [
    getLedgerKicker(summary),
    summary.moduleTitle,
    "",
  ];

  for (const item of summary.lineItems) {
    lines.push(`- ${item.label}: ${item.priceDeltaLabel}`);
  }

  if (summary.lineItems.length > 0) {
    lines.push("");
  }

  if (summary.contextItems.length > 0) {
    lines.push(
      `${emailCopy.ledger.context}: ${summary.contextItems.join("; ")}`,
      "",
    );
  }

  lines.push(
    `${emailCopy.ledger.total}: ${summary.totalLabel}`,
    `${emailCopy.ledger.timeline}: ${summary.timelineLabel}`,
  );

  if (summary.opexLabel) {
    lines.push(`${emailCopy.ledger.opex}: ${summary.opexLabel}`);
  }

  if (summary.safeStartLabel) {
    lines.push(`${emailCopy.ledger.safeStart}: ${summary.safeStartLabel}`);
  }

  if (summary.extraNoteLabel) {
    lines.push("", summary.extraNoteLabel);
  }

  lines.push(
    "",
    emailCopy.ledger.disclaimer,
    "",
    `${emailCopy.ledger.openLink} ${summary.resumeUrl}`,
  );

  return lines.join("\n");
};

const renderConfiguratorLedger = (
  summary: ComputedConfigurationSummary,
  websiteUrl: string = emailCopy.paths.website,
): RenderedConfiguratorLedger => {
  assertSafeConfiguratorResumeUrl(
    summary.resumeUrl,
    websiteUrl,
  );

  return {
    html: renderConfiguratorLedgerHtml(summary),
    text: renderConfiguratorLedgerText(summary),
  };
};

export {
  CONFIGURATOR_LEDGER_PLACEHOLDER,
  escapeHtml,
  renderConfiguratorLedger,
};
