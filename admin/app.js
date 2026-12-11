import { renderConfiguration } from "./dossier.js";

const RUNTIME_CONFIG = globalThis.ADMIN_CONFIG;

if (!RUNTIME_CONFIG) {
  throw new Error("ADMIN_CONFIG is not configured.");
}

const API_BASE = RUNTIME_CONFIG.apiBase;
const ROUTES = RUNTIME_CONFIG.routes;

if (
  !ROUTES ||
  typeof API_BASE !== "string" ||
  API_BASE.length === 0
) {
  throw new Error("ADMIN_CONFIG is invalid.");
}

const messagePath = messageId =>
  ROUTES.message.replace(
    "{messageId}",
    () => encodeURIComponent(messageId),
  );
const replyPath = messageId =>
  ROUTES.reply.replace(
    "{messageId}",
    () => encodeURIComponent(messageId),
  );

const COPY_URL = "/copy.pl.json";
const TOKEN_KEY = "mileszko_admin_access_token";
const VERIFIER_KEY = "mileszko_admin_code_verifier";
const STATE_KEY = "mileszko_admin_oauth_state";

const listStatus = document.querySelector("#list-status");
const detailStatus = document.querySelector("#detail-status");
const actionStatus = document.querySelector("#action-status");
const messageList = document.querySelector("#message-list");
const messageDetail = document.querySelector("#message-detail");
const messageMetadata = document.querySelector("#message-metadata");
const messageConfiguration = document.querySelector("#message-configuration");
const messageBody = document.querySelector("#message-body");
const messageAttachments = document.querySelector("#message-attachments");
const replyForm = document.querySelector("#reply-form");
const replyText = document.querySelector("#reply-text");
const sendReplyButton = document.querySelector("#send-reply");
const deleteButton = document.querySelector("#delete-message");
const logoutButton = document.querySelector("#logout");

let adminCopy;
let config;
let selectedMessageId;
let accessToken = sessionStorage.getItem(TOKEN_KEY);
let openRequestSeq = 0;
let openMessageAbortController;

const setStatus = (element, message) => {
  element.textContent = message;
};

const loadCopy = async () => {
  const response = await fetch(COPY_URL);

  if (!response.ok) {
    throw new Error(`Copy request failed with status ${response.status}.`);
  }

  const copy = await response.json();

  if (!copy || typeof copy !== "object") {
    throw new Error("Invalid copy file format.");
  }

  return copy;
};

const applyCopy = () => {
  for (const element of document.querySelectorAll("[data-copy]")) {
    const copyKey = element.dataset.copy;
    const value = adminCopy[copyKey];

    if (value) {
      element.textContent = value;
    }
  }
};

const base64Url = bytes => btoa(String.fromCodePoint(...bytes))
  .replaceAll("+", "-")
  .replaceAll("/", "_")
  .replaceAll("=", "");

const createVerifier = () => {
  const bytes = new Uint8Array(64);
  crypto.getRandomValues(bytes);

  return base64Url(bytes);
};

const createChallenge = async (verifier) => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder()
      .encode(verifier),
  );

  return base64Url(new Uint8Array(digest));
};

const loadConfig = async () => {
  const response = await fetch(`${API_BASE}${ROUTES.config}`);

  if (!response.ok) {
    throw new Error(adminCopy.loginConfigError);
  }

  return response.json();
};

const redirectToLogin = async () => {
  const verifier = createVerifier();
  const challenge = await createChallenge(verifier);
  const state = createVerifier();
  const redirectUri = `${location.origin}/`;

  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: config.clientId,
    code_challenge: challenge,
    code_challenge_method: "S256",
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email",
    state,
  });

  location.assign(`${config.cognitoDomain}/oauth2/authorize?${params.toString()}`);
};

const exchangeCode = async (code, returnedState) => {
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  const expectedState = sessionStorage.getItem(STATE_KEY);

  if (!verifier) {
    sessionStorage.removeItem(VERIFIER_KEY);
    sessionStorage.removeItem(STATE_KEY);
    throw new Error(adminCopy.loginVerifierMissing);
  }

  if (!expectedState || returnedState !== expectedState) {
    sessionStorage.removeItem(VERIFIER_KEY);
    sessionStorage.removeItem(STATE_KEY);
    throw new Error(adminCopy.loginFailed);
  }

  const body = new URLSearchParams({
    client_id: config.clientId,
    code,
    code_verifier: verifier,
    grant_type: "authorization_code",
    redirect_uri: `${location.origin}/`,
  });
  const response = await fetch(`${config.cognitoDomain}/oauth2/token`, {
    body,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(adminCopy.loginFailed);
  }

  const tokens = await response.json();

  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);

  if (
    typeof tokens.id_token !== "string" ||
    tokens.id_token.length === 0
  ) {
    throw new Error(adminCopy.loginFailed);
  }

  sessionStorage.setItem(TOKEN_KEY, tokens.id_token);
  accessToken = tokens.id_token;
  history.replaceState({}, "", "/");
};

const formatCopyValue = value =>
  typeof value === "number" ?
    value.toLocaleString("pl-PL") :
    String(value);

const interpolateCopy = (template, values = {}) =>
  template.replaceAll(
    /\{\{(\w+)\}\}/g,
    (match, key) =>
      Object.hasOwn(
        values,
        key,
      ) ?
        formatCopyValue(values[key]) :
        match,
  );

const readErrorMessage = async (response) => {
  try {
    const error = await response.json();
    const code = typeof error.code === "string" ? error.code : "";
    const message = adminCopy.errors?.[code] ?? adminCopy.operationFailed;

    return interpolateCopy(
      message,
      error.details ?? {},
    );
  }
  catch {
    return adminCopy.operationFailed;
  }
};

const apiFetch = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401) {
    sessionStorage.removeItem(TOKEN_KEY);
    await redirectToLogin();

    throw new Error(adminCopy.sessionExpired);
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return response.json();
};

const formatDate = (value) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("pl-PL");
};

const clearChildren = (element) => {
  element.replaceChildren();
};

const renderMetadata = (message) => {
  clearChildren(messageMetadata);

  const fields = [
    [
      adminCopy.metadata.direction,
      message.Direction === "outbound" ?
        adminCopy.direction.outbound :
        adminCopy.direction.inbound,
    ],
    [adminCopy.metadata.from, message.From],
    [adminCopy.metadata.to, message.To],
    [adminCopy.metadata.subject, message.Subject || adminCopy.noSubject],
  ];

  const metadata = message.Metadata ?? {
    cooperation: message.Cooperation,
    nda: message.Nda,
  };

  if (metadata.cooperation) {
    fields.push([
      adminCopy.cooperationLabel,
      adminCopy.cooperationValues[metadata.cooperation] ?? metadata.cooperation,
    ]);
  }

  if (metadata.nda) {
    fields.push([adminCopy.ndaLabel, metadata.nda]);
  }

  if (message.Quarantined) {
    fields.push([adminCopy.quarantineLabel, adminCopy.quarantineWarning]);
  }

  if (message.AuthVerdict) {
    const verdict = Object.entries(message.AuthVerdict)
      .map(([mechanism, value]) => `${mechanism.toUpperCase()}: ${value}`)
      .join(" · ");

    fields.push([adminCopy.authVerdictLabel, verdict]);
  }

  fields.push([adminCopy.metadata.date, formatDate(message.ReceivedAt)]);

  for (const [label, value] of fields) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");

    term.textContent = label;
    description.textContent = value;
    messageMetadata.append(term, description);
  }
};

const renderAttachments = (attachments) => {
  clearChildren(messageAttachments);

  for (const attachment of attachments) {
    const isSafeUrl = (() => {
      try {
        const url = new URL(attachment.url);
        const isLocalDevelopment =
          location.protocol === "http:" &&
          (
            url.hostname === "127.0.0.1" ||
            url.hostname === "localhost"
          );

        return url.protocol === "https:" ||
          (url.protocol === "http:" && isLocalDevelopment);
      }
      catch {
        return false;
      }
    })();
    const element = document.createElement(isSafeUrl ? "a" : "span");

    if (isSafeUrl) {
      element.href = attachment.url;
      element.rel = "noopener noreferrer";
      element.target = "_blank";
    }

    element.textContent = attachment.filename;
    messageAttachments.append(element);
  }
};

const updateActiveMessageRow = (messageId) => {
  for (const button of messageList.querySelectorAll(
    "button[data-message-id]",
  )) {
    button.setAttribute(
      "aria-current",
      button.dataset.messageId === messageId ? "true" : "false",
    );
  }
};

const openMessage = async (messageId) => {
  openMessageAbortController?.abort();

  const controller = new AbortController();
  const requestSeq = ++openRequestSeq;

  openMessageAbortController = controller;
  selectedMessageId = messageId;
  updateActiveMessageRow(messageId);
  setStatus(detailStatus, adminCopy.loading);
  messageDetail.hidden = true;

  try {
    const result = await apiFetch(
      messagePath(messageId),
      { signal: controller.signal },
    );

    if (requestSeq !== openRequestSeq) {
      return;
    }

    renderMetadata(result.message);
    renderConfiguration(
      messageConfiguration,
      result.message.Metadata?.configuration,
      adminCopy,
    );
    messageBody.textContent = result.message.Text || adminCopy.noText;
    renderAttachments(result.attachments);
    replyForm.hidden = result.message.Direction === "outbound";
    messageDetail.hidden = false;
    setStatus(detailStatus, "");
    setStatus(actionStatus, "");

    if (openMessageAbortController === controller) {
      openMessageAbortController = undefined;
    }
  }
  catch (error) {
    if (error?.name === "AbortError") {
      return;
    }

    if (requestSeq === openRequestSeq) {
      setStatus(detailStatus, error.message);
    }
  }
};

const renderMessages = (messages) => {
  clearChildren(messageList);

  if (messages.length === 0) {
    setStatus(listStatus, adminCopy.noMessages);
    return;
  }

  setStatus(listStatus, "");

  for (const message of messages) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const subject = document.createElement("strong");
    const meta = document.createElement("small");

    button.type = "button";
    button.dataset.messageId = message.MessageId;
    button.setAttribute(
      "aria-current",
      message.MessageId === selectedMessageId ? "true" : "false",
    );
    subject.textContent = message.Subject || adminCopy.noSubject;
    const quarantine = message.Quarantined ?
      ` · ${adminCopy.quarantinedLabel}` :
      "";

    meta.textContent = `${formatDate(message.ReceivedAt)} · ${message.From}${quarantine}`;
    button.append(subject, meta);
    button.addEventListener(
      "click",
      () => {
        openMessage(message.MessageId);
      },
    );
    item.append(button);
    messageList.append(item);
  }
};

const loadMessages = async () => {
  setStatus(listStatus, adminCopy.loading);

  try {
    const result = await apiFetch(ROUTES.messages);

    renderMessages(result.messages);
  }
  catch (error) {
    setStatus(listStatus, error.message);
  }
};

const sendReply = async (event) => {
  event.preventDefault();

  if (!selectedMessageId || sendReplyButton.disabled) {
    return;
  }

  const targetMessageId = selectedMessageId;
  const text = replyText.value.trim();

  if (!text) {
    setStatus(actionStatus, adminCopy.replyEmpty);
    return;
  }

  setStatus(actionStatus, adminCopy.replySending);
  sendReplyButton.disabled = true;

  try {
    await apiFetch(replyPath(targetMessageId), {
      body: JSON.stringify({ text }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    if (selectedMessageId === targetMessageId) {
      replyText.value = "";
      setStatus(actionStatus, adminCopy.replySent);
    }

    await loadMessages();
  }
  catch (error) {
    if (selectedMessageId === targetMessageId) {
      setStatus(actionStatus, error.message);
    }
  }
  finally {
    sendReplyButton.disabled = false;
  }
};

const deleteSelectedMessage = async () => {
  if (
    !selectedMessageId ||
    deleteButton.disabled ||
    !confirm(adminCopy.deleteConfirm)
  ) {
    return;
  }

  const targetMessageId = selectedMessageId;

  setStatus(actionStatus, adminCopy.deleting);
  deleteButton.disabled = true;

  try {
    await apiFetch(messagePath(targetMessageId), { method: "DELETE" });

    if (selectedMessageId === targetMessageId) {
      selectedMessageId = undefined;
      messageDetail.hidden = true;
      setStatus(detailStatus, adminCopy.deleted);
      setStatus(actionStatus, "");
    }

    await loadMessages();
  }
  catch (error) {
    if (selectedMessageId === targetMessageId) {
      setStatus(actionStatus, error.message);
    }
  }
  finally {
    deleteButton.disabled = false;
  }
};

const logout = () => {
  sessionStorage.removeItem(TOKEN_KEY);

  if (!config) {
    location.reload();
    return;
  }

  const params = new URLSearchParams({
    client_id: config.clientId,
    logout_uri: `${location.origin}/`,
  });

  location.assign(`${config.cognitoDomain}/logout?${params.toString()}`);
};

const renderLoginRetry = (message = adminCopy.loginFailed) => {
  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
  history.replaceState({}, "", "/");
  setStatus(listStatus, message);

  const retry = document.createElement("button");

  retry.type = "button";
  retry.textContent = adminCopy.loginRetry ?? "Spróbuj ponownie";
  retry.addEventListener(
    "click",
    () => {
      redirectToLogin();
    },
  );
  listStatus.append(" ", retry);
  document.body.dataset.auth = "ready";
};

const start = async () => {
  config = await loadConfig();

  if (Number.isSafeInteger(config.maxReplyLength)) {
    replyText.maxLength = config.maxReplyLength;
  }

  const url = new URL(location.href);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError) {
    renderLoginRetry();
    return;
  }

  if (code) {
    try {
      await exchangeCode(code, returnedState);
    }
    catch (error) {
      renderLoginRetry(
        error instanceof Error ? error.message : adminCopy.loginFailed,
      );
      return;
    }
  }
  else if (!accessToken) {
    await redirectToLogin();
    return;
  }

  logoutButton.hidden = false;
  await loadMessages();
  document.body.dataset.auth = "ready";
};

replyForm.addEventListener(
  "submit",
  sendReply,
);
document.querySelector("#refresh")
  .addEventListener(
    "click",
    loadMessages,
  );
document.querySelector("#delete-message")
  .addEventListener(
    "click",
    deleteSelectedMessage,
  );
logoutButton.addEventListener(
  "click",
  logout,
);

try {
  adminCopy = await loadCopy();
  applyCopy();
  await start();
}
catch (error) {
  document.body.dataset.auth = "ready";
  setStatus(listStatus, error.message);
}
