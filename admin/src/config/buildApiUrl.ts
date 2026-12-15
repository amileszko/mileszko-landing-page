import {
  ADMIN_CONFIG_PATH,
  ADMIN_MESSAGE_PATH,
  ADMIN_MESSAGE_REPLY_PATH,
  ADMIN_MESSAGES_PATH,
} from "@mileszko-landing-page/admin-contract";

const adminRoutes = {
  config: ADMIN_CONFIG_PATH,
  message: ADMIN_MESSAGE_PATH,
  messages: ADMIN_MESSAGES_PATH,
  reply: ADMIN_MESSAGE_REPLY_PATH,
} as const;

type AdminRoute = keyof typeof adminRoutes;

const buildApiUrl = (
  apiBase: string,
  route: AdminRoute,
  messageId?: string,
): string => {
  const template = adminRoutes[route];
  const path = messageId === undefined ?
    template :
    template.replace(
      "{messageId}",
      () => encodeURIComponent(messageId),
    );

  return `${apiBase.replace(/\/+$/u, "")}${path}`;
};

export { type AdminRoute, buildApiUrl };
