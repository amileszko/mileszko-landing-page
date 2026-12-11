const DEFAULT_CONFIGURATOR_ORIGIN = "https://mileszko.pl";
const CONFIGURATOR_PATH = "/wycena";

const getConfiguratorOrigin = () =>
  globalThis.ADMIN_CONFIG?.websiteOrigin ?? DEFAULT_CONFIGURATOR_ORIGIN;

const isNonEmptyString = value =>
  typeof value === "string" && value.trim().length > 0;

const isSafeConfiguratorResumeUrl = (value) => {
  if (!isNonEmptyString(value)) {
    return false;
  }

  try {
    const url = new URL(value);
    const configuredOrigin = new URL(getConfiguratorOrigin());
    const isLocalOrigin = [
      "127.0.0.1",
      "localhost",
    ].includes(configuredOrigin.hostname);

    return (url.protocol === "https:" || isLocalOrigin) &&
      url.origin === configuredOrigin.origin &&
      url.pathname === CONFIGURATOR_PATH;
  }
  catch {
    return false;
  }
};

const getDocument = container => container.ownerDocument ?? document;

const appendTextElement = (
  doc,
  parent,
  tagName,
  className,
  text,
) => {
  const element = doc.createElement(tagName);

  if (className) {
    element.className = className;
  }

  element.textContent = text;
  parent.append(element);

  return element;
};

const appendSummaryRow = (doc, parent, label, value) => {
  if (!isNonEmptyString(label) || !isNonEmptyString(value)) {
    return;
  }

  const row = doc.createElement("div");

  row.className = "config-dossier-summary-row";
  appendTextElement(doc, row, "dt", "", label);
  appendTextElement(doc, row, "dd", "", value);
  parent.append(row);
};

const renderConfiguration = (container, configuration, copy) => {
  const doc = getDocument(container);

  container.replaceChildren();
  container.hidden = true;

  if (!configuration || typeof configuration !== "object") {
    return;
  }

  const lineItems = Array.isArray(configuration.lineItems) ?
    configuration.lineItems.filter(item =>
      item &&
      typeof item === "object" &&
      isNonEmptyString(item.label) &&
      isNonEmptyString(item.priceDeltaLabel)) :
    [];
  const moduleCode = isNonEmptyString(configuration.moduleCode) ?
    configuration.moduleCode :
    "";
  const moduleTitle = isNonEmptyString(configuration.moduleTitle) ?
    configuration.moduleTitle :
    "";
  const totalLabel = isNonEmptyString(configuration.totalLabel) ?
    configuration.totalLabel :
    "";

  if (!moduleTitle && !totalLabel) {
    return;
  }

  container.hidden = false;
  appendTextElement(
    doc,
    container,
    "h3",
    "",
    copy.configurationHeading,
  );

  if (moduleCode) {
    appendTextElement(
      doc,
      container,
      "p",
      "config-dossier-kicker",
      moduleCode,
    );
  }

  if (moduleTitle) {
    appendTextElement(
      doc,
      container,
      "p",
      "config-dossier-title",
      moduleTitle,
    );
  }

  if (lineItems.length > 0) {
    const items = doc.createElement("dl");

    items.className = "config-dossier-items";

    for (const item of lineItems) {
      const row = doc.createElement("div");

      row.className = "config-dossier-item";
      appendTextElement(doc, row, "dt", "", item.label);
      appendTextElement(doc, row, "dd", "", item.priceDeltaLabel);
      items.append(row);
    }

    container.append(items);
  }

  const contextItems = Array.isArray(configuration.contextItems) ?
    configuration.contextItems.filter(item => isNonEmptyString(item)) :
    [];

  if (contextItems.length > 0) {
    const context = doc.createElement("p");
    const label = doc.createElement("strong");
    const value = doc.createElement("span");

    context.className = "config-dossier-note";
    label.textContent = `${copy.configurationContext}: `;
    value.textContent = contextItems.join(" • ");
    context.append(label, value);
    container.append(context);
  }

  if (totalLabel) {
    const summary = doc.createElement("dl");
    const total = doc.createElement("div");

    summary.className = "config-dossier-summary";
    total.className = "config-dossier-total";
    appendTextElement(doc, total, "dt", "", copy.configurationTotal);
    appendTextElement(doc, total, "dd", "", totalLabel);
    summary.append(total);
    appendSummaryRow(
      doc,
      summary,
      copy.configurationTimeline,
      configuration.timelineLabel,
    );
    appendSummaryRow(
      doc,
      summary,
      copy.configurationOpex,
      configuration.opexLabel,
    );
    container.append(summary);
  }

  if (isNonEmptyString(configuration.safeStartLabel)) {
    const note = doc.createElement("p");
    const label = doc.createElement("strong");
    const value = doc.createElement("span");

    note.className = "config-dossier-note";
    label.textContent = `${copy.configurationSafeStart}: `;
    value.textContent = configuration.safeStartLabel;
    note.append(label, value);
    container.append(note);
  }

  if (isNonEmptyString(configuration.extraNoteLabel)) {
    appendTextElement(
      doc,
      container,
      "p",
      "config-dossier-note",
      configuration.extraNoteLabel,
    );
  }

  if (isSafeConfiguratorResumeUrl(configuration.resumeUrl)) {
    const link = doc.createElement("a");

    link.className = "config-dossier-link";
    link.href = configuration.resumeUrl;
    link.rel = "noopener noreferrer";
    link.target = "_blank";
    link.textContent = copy.configurationOpenLink;
    container.append(link);
  }
};

export {
  isSafeConfiguratorResumeUrl,
  renderConfiguration,
};
