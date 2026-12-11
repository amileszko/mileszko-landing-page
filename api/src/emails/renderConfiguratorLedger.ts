import { type ComputedConfigurationSummary } from "../configurator";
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

const getLedgerKicker = (summary: ComputedConfigurationSummary): string =>
  emailCopy.ledger.kicker
    .split("{{moduleCode}}")
    .join(summary.moduleCode);

const assertSafeResumeUrl = (
  resumeUrl: string,
  websiteUrl: string,
): void => {
  const url = new URL(resumeUrl);
  const expectedUrl = new URL(websiteUrl);
  const expectedOrigin = expectedUrl.origin;
  const isLocalOrigin = [
    "127.0.0.1",
    "localhost",
  ].includes(expectedUrl.hostname);

  if (
    url.origin !== expectedOrigin ||
    url.pathname !== "/wycena" ||
    (!isLocalOrigin && url.protocol !== "https:")
  ) {
    throw new Error("Unsafe configurator resume URL.");
  }
};

const renderLineItemsHtml = (
  summary: ComputedConfigurationSummary,
): string => {
  if (summary.lineItems.length === 0) {
    return "";
  }

  const rows = summary.lineItems
    .map(item => `
      <tr>
        <td style="padding:10px 0 0;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.5;color:#0A1314;">${escapeHtml(item.label)}</td>
        <td align="right" style="padding:10px 0 0 16px;font-family:'JetBrains Mono','Courier New',monospace;font-size:12px;line-height:1.5;color:#0A1314;white-space:nowrap;">${escapeHtml(item.priceDeltaLabel)}</td>
      </tr>`)
    .join("");

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;border-top:1px solid #E4E4DD;">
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
    <p style="margin:16px 0 0;font-family:'JetBrains Mono','Courier New',monospace;font-size:11px;line-height:1.4;letter-spacing:0.08em;text-transform:uppercase;color:#5F6B69;">${escapeHtml(emailCopy.ledger.context)}</p>
    <p style="margin:4px 0 0;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.5;color:#0A1314;">${summary.contextItems.map(item => escapeHtml(item))
      .join(" • ")}</p>`;
};

const renderOptionalRowsHtml = (
  summary: ComputedConfigurationSummary,
): string => {
  const timelineRow = `
    <tr>
      <td style="padding:12px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#5F6B69;">${escapeHtml(emailCopy.ledger.timeline)}</td>
      <td align="right" style="padding:12px 0 0 16px;font-family:'JetBrains Mono','Courier New',monospace;font-size:12px;line-height:1.5;color:#0A1314;">${escapeHtml(summary.timelineLabel)}</td>
    </tr>`;
  const opexRow = summary.opexLabel ?
    `
    <tr>
      <td style="padding:8px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#5F6B69;">${escapeHtml(emailCopy.ledger.opex)}</td>
      <td align="right" style="padding:8px 0 0 16px;font-family:'JetBrains Mono','Courier New',monospace;font-size:12px;line-height:1.5;color:#0A1314;">${escapeHtml(summary.opexLabel)}</td>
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
      <p style="margin:16px 0 0;padding:12px;background-color:#FFFFFF;border:1px solid #E4E4DD;border-radius:4px;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.5;color:#0A1314;">
        <strong>${escapeHtml(emailCopy.ledger.safeStart)}:</strong> ${escapeHtml(summary.safeStartLabel)}
      </p>`);
  }

  if (summary.extraNoteLabel) {
    parts.push(`
      <p style="margin:12px 0 0;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.5;color:#5F6B69;">${escapeHtml(summary.extraNoteLabel)}</p>`);
  }

  return parts.join("");
};

const renderConfiguratorLedgerHtml = (
  summary: ComputedConfigurationSummary,
): string => {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F5F5F1;border:1px solid #D6D6CE;border-radius:4px;">
      <tbody>
        <tr>
          <td style="padding:24px;">
            <p style="margin:0;font-family:'JetBrains Mono','Courier New',monospace;font-size:11px;line-height:1.4;letter-spacing:0.08em;text-transform:uppercase;color:#0F766E;">${escapeHtml(getLedgerKicker(summary))}</p>
            <p style="margin:8px 0 0;font-family:Inter,Arial,sans-serif;font-size:20px;line-height:1.3;font-weight:600;color:#0A1314;">${escapeHtml(summary.moduleTitle)}</p>
            ${renderLineItemsHtml(summary)}
            ${renderContextHtml(summary)}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;border-top:1.5px dashed #D6D6CE;">
              <tbody>
                <tr>
                  <td style="padding:16px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.5;color:#5F6B69;">${escapeHtml(emailCopy.ledger.total)}</td>
                </tr>
                <tr>
                  <td style="padding:4px 0 0;font-family:'JetBrains Mono','Courier New',monospace;font-size:20px;line-height:1.3;font-weight:600;color:#0A1314;">${escapeHtml(summary.totalLabel)}</td>
                </tr>
              </tbody>
            </table>
            ${renderOptionalRowsHtml(summary)}
            ${renderNotesHtml(summary)}
            <p style="margin:20px 0 0;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:1.6;color:#5F6B69;">${escapeHtml(emailCopy.ledger.disclaimer)}</p>
            <p style="margin:12px 0 0;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.5;">
              <a href="${escapeHtml(summary.resumeUrl)}" style="color:#0F766E;text-decoration:underline;">${escapeHtml(emailCopy.ledger.openLink)} &rarr;</a>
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
  assertSafeResumeUrl(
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
