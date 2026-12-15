import { MAX_MESSAGE_ID_LENGTH } from "@mileszko-landing-page/admin-contract";

const MESSAGE_QUERY_PARAM = "message";

const parseMessageId = (
  value: null | string | undefined,
): string | undefined =>
  value === null ||
  value === undefined ||
  value.trim().length === 0 ||
  value.length > MAX_MESSAGE_ID_LENGTH ?
    undefined :
    value;

const readMessageId = (href: string): string | undefined =>
  parseMessageId(new URL(href).searchParams.get(MESSAGE_QUERY_PARAM));

const buildMessagePath = (
  href: string,
  messageId: string | undefined,
): string => {
  const url = new URL(href);

  if (messageId === undefined) {
    url.searchParams.delete(MESSAGE_QUERY_PARAM);
  }
  else {
    url.searchParams.set(MESSAGE_QUERY_PARAM, messageId);
  }

  return `${url.pathname}${url.search}${url.hash}`;
};

export {
  buildMessagePath,
  parseMessageId,
  readMessageId,
};
