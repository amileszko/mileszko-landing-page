import { type adminMessageSummarySchema } from "@mileszko-landing-page/inbox";
import { type z } from "zod";

type MessageSummary = z.output<typeof adminMessageSummarySchema>;

interface MessageThread {
  hasInbound: boolean
  hasOutbound: boolean
  hasQuarantined: boolean
  id: string
  isContactForm: boolean
  latestInboundId: string | undefined
  latestMessage: MessageSummary
  latestReceivedAt: string
  messageIds: string[]
  messages: MessageSummary[]
  participant: string
  primaryMessageId: string
  subject: string
}

const REPLY_PREFIX = /^(?:(?:re|fwd?|odp|pd|aw)\s*:\s*)+/iu;

const normalizeThreadSubject = (subject: string): string =>
  subject.trim()
    .replace(REPLY_PREFIX, "")
    .replaceAll(/\s+/gu, " ")
    .trim();

const extractParticipantEmail = (value: string | undefined): string => {
  if (!value) {
    return "";
  }

  const bracketed = /<([^>]+)>/u.exec(value);
  const candidate = (bracketed?.[1] ?? value).trim()
    .toLowerCase();

  return candidate;
};

const getThreadParticipant = (message: MessageSummary): string => (
  message.Direction === "outbound" && message.To ?
    message.To :
    message.From
);

const compareChronological = (
  left: MessageSummary,
  right: MessageSummary,
): number => {
  const byTime = left.ReceivedAt.localeCompare(right.ReceivedAt);

  if (byTime !== 0) {
    return byTime;
  }

  if (left.Direction !== right.Direction) {
    return left.Direction === "inbound" ? -1 : 1;
  }

  return left.MessageId.localeCompare(right.MessageId);
};

const findLastMatching = <T>(
  items: T[],
  predicate: (item: T) => boolean,
): T | undefined => {
  for (let index = items.length - 1; index >= 0; index -= 1) {
    const item = items[index];

    if (predicate(item)) {
      return item;
    }
  }

  return undefined;
};

const groupMessagesIntoThreads = (
  messages: MessageSummary[],
): MessageThread[] => {
  if (messages.length === 0) {
    return [];
  }

  const parents = messages.map((_, index) => index);
  const findRoot = (index: number): number => {
    let current = index;

    while (parents[current] !== current) {
      parents[current] = parents[parents[current]];
      current = parents[current];
    }

    return current;
  };
  const union = (left: number, right: number): void => {
    const leftRoot = findRoot(left);
    const rightRoot = findRoot(right);

    if (leftRoot !== rightRoot) {
      parents[rightRoot] = leftRoot;
    }
  };

  const indexByMessageId = new Map<string, number>();

  for (const [index, message] of messages.entries()) {
    indexByMessageId.set(message.MessageId, index);
  }

  const indexByThreadId = new Map<string, number>();
  const indexBySubjectParticipant = new Map<string, number>();

  for (const [index, message] of messages.entries()) {
    if (message.InReplyTo) {
      const parentIndex = indexByMessageId.get(message.InReplyTo);

      if (parentIndex !== undefined) {
        union(index, parentIndex);
      }
    }

    if (message.ThreadId) {
      const rootMessageIndex = indexByMessageId.get(message.ThreadId);

      if (rootMessageIndex !== undefined) {
        union(index, rootMessageIndex);
      }

      const existingThreadIndex = indexByThreadId.get(message.ThreadId);

      if (existingThreadIndex === undefined) {
        indexByThreadId.set(message.ThreadId, index);
      }
      else {
        union(index, existingThreadIndex);
      }
    }

    const normalizedSubject = normalizeThreadSubject(message.Subject)
      .toLowerCase();
    const participantEmail = extractParticipantEmail(
      getThreadParticipant(message),
    );

    if (normalizedSubject && participantEmail) {
      const fallbackKey = `${normalizedSubject}\0${participantEmail}`;
      const existingFallbackIndex = indexBySubjectParticipant.get(fallbackKey);

      if (existingFallbackIndex === undefined) {
        indexBySubjectParticipant.set(fallbackKey, index);
      }
      else {
        union(index, existingFallbackIndex);
      }
    }
  }

  const grouped = new Map<number, MessageSummary[]>();

  for (const [index, message] of messages.entries()) {
    const root = findRoot(index);
    const bucket = grouped.get(root);

    if (bucket) {
      bucket.push(message);
    }
    else {
      grouped.set(root, [message]);
    }
  }

  const threads: MessageThread[] = [];

  for (const group of grouped.values()) {
    const sorted = [...group].sort(compareChronological);
    const oldestMessage = sorted[0];
    const latestMessage = sorted[sorted.length - 1] ?? oldestMessage;
    const latestInbound = findLastMatching(
      sorted,
      message => message.Direction === "inbound",
    );
    const normalizedSubject = normalizeThreadSubject(oldestMessage.Subject);
    const subject = normalizedSubject && sorted.length > 1 ?
      normalizedSubject :
      oldestMessage.Subject;

    threads.push({
      hasInbound: sorted.some(message => message.Direction === "inbound"),
      hasOutbound: sorted.some(message => message.Direction === "outbound"),
      hasQuarantined: sorted.some(message => Boolean(message.Quarantined)),
      id: oldestMessage.MessageId,
      isContactForm: sorted.some(message => message.Source === "contact-form"),
      latestInboundId: latestInbound?.MessageId,
      latestMessage,
      latestReceivedAt: latestMessage.ReceivedAt,
      messageIds: sorted.map(message => message.MessageId),
      messages: sorted,
      participant: getThreadParticipant(latestInbound ?? latestMessage),
      primaryMessageId: latestInbound?.MessageId ?? latestMessage.MessageId,
      subject,
    });
  }

  return [...threads].sort((left, right) => {
    const byLatest = right.latestReceivedAt.localeCompare(
      left.latestReceivedAt,
    );

    return byLatest === 0 ?
      left.id.localeCompare(right.id) :
      byLatest;
  });
};

const findThreadForMessage = (
  threads: MessageThread[],
  messageId: string | undefined,
): MessageThread | undefined => (
  messageId === undefined ?
    undefined :
    threads.find(thread => thread.messageIds.includes(messageId))
);

const matchesThreadQuery = (
  thread: MessageThread,
  query: string,
): boolean => (
  thread.subject.toLowerCase()
    .includes(query) ||
    thread.participant.toLowerCase()
      .includes(query) ||
      thread.messages.some(message =>
        message.From.toLowerCase()
          .includes(query) ||
          (message.To?.toLowerCase()
            .includes(query) ?? false) ||
            message.Subject.toLowerCase()
              .includes(query))
);

const filterThreads = (
  threads: MessageThread[],
  rawQuery: string,
): MessageThread[] => {
  const query = rawQuery.trim()
    .toLowerCase();

  return query ?
    threads.filter(thread => matchesThreadQuery(thread, query)) :
    threads;
};

export {
  extractParticipantEmail,
  filterThreads,
  findThreadForMessage,
  getThreadParticipant,
  groupMessagesIntoThreads,
  type MessageSummary,
  type MessageThread,
  normalizeThreadSubject,
};
