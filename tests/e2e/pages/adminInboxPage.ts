import { type Page } from "@playwright/test";

const ADMIN_ORIGIN = "http://127.0.0.1:4174";

const createAdminInboxPage = (page: Page) => {
  type AccessibleName = RegExp | string;
  const deleteButton = page.getByRole(
    "button",
    { name: "Usuń wiadomość" },
  );
  const deleteDialog = page.getByRole("dialog");
  const deleteCancelButton = deleteDialog.getByRole(
    "button",
    { name: "Anuluj" },
  );
  const deleteConfirmButton = deleteDialog.getByRole(
    "button",
    { name: "Usuń wiadomość" },
  );
  const detailRegion = page.getByRole(
    "region",
    { exact: true, name: "Szczegóły wiadomości" },
  );
  const directionFilter = page.getByRole(
    "radiogroup",
    { name: "Kierunek wiadomości" },
  );
  const listRegion = page.getByRole(
    "region",
    { exact: true, name: "Wiadomości" },
  );
  const replyForm = page.getByTestId("reply-form");
  const replyText = page.getByLabel("Odpowiedź");
  const sendReplyButton = page.getByRole(
    "button",
    { name: "Wyślij odpowiedź" },
  );

  const messageButton = (name: AccessibleName) =>
    listRegion.getByRole(
      "button",
      { name },
    );

  return {
    actionStatus: page.getByTestId("action-status"),
    attachmentLink: (filename: string) =>
      page.getByTestId("message-attachments")
        .getByRole(
          "link",
          { name: filename },
        ),
    attachments: page.getByTestId("message-attachments"),
    authStatus: page.getByTestId("auth-status"),
    body: page.getByTestId("message-body"),
    cancelDeleteSelectedMessage: async () => {
      await deleteButton.click();
      await deleteCancelButton.click();
    },
    configurationDossier: page.getByTestId("configuration-dossier"),
    deleteButton,
    deleteDialog,
    deleteSelectedMessage: async () => {
      await deleteButton.click();
      await deleteConfirmButton.click();
    },
    detailRegion,
    detailStatus: page.getByTestId("detail-status"),
    directionFilter,
    directionOption: (name: string) =>
      directionFilter.getByRole(
        "radio",
        { name },
      ),
    goto: async (search = "") => {
      await page.goto(`${ADMIN_ORIGIN}/${search}`);
    },
    layout: page.getByRole("main"),
    listRegion,
    listStatus: page.getByTestId("list-status"),
    loadMoreButton: page.getByRole(
      "button",
      { name: "Załaduj więcej" },
    ),
    logoutButton: page.getByRole(
      "button",
      { name: "Wyloguj się" },
    ),
    messageButton,
    messageSubjects: page.getByTestId("message-subject"),
    metadata: page.getByTestId("message-metadata"),
    openMessage: async (name: AccessibleName) => {
      await messageButton(name)
        .click();
    },
    refreshButton: page.getByRole(
      "button",
      { name: "Odśwież" },
    ),
    replyForm,
    replyText,
    retryLoginButton: page.getByRole(
      "button",
      { name: "Spróbuj ponownie" },
    ),
    selectDirection: async (name: string) => {
      await directionFilter.getByRole(
        "radio",
        { name },
      )
        .check();
    },
    sendReply: async (text: string) => {
      await replyText.fill(text);
      await sendReplyButton.click();
    },
    sendReplyButton,
    topBar: page.getByRole("banner"),
  };
};

type AdminInboxPage = ReturnType<typeof createAdminInboxPage>;

export { ADMIN_ORIGIN, type AdminInboxPage, createAdminInboxPage };
