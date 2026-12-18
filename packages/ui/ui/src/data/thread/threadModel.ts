import { normalizeForSearch } from '../../actions/list-panel/listPanel';

import { findMentions, mentionToken } from '../../display/markdown/mentions';

import type { AvatarIdentity } from '../../display/person/Person';

import type { AttachmentItem } from '../../forms/file-upload/AttachmentList';


/* --------
 * Types Definition
 * -------- */

/** Someone in a thread: who wrote a message, or who can be mentioned. The identity of their avatar, with an id */
export type ThreadPerson = AvatarIdentity & { readonly id: string };

export interface ThreadMessage {
  readonly id: string;

  readonly author: ThreadPerson;

  /** When it was written: an ISO instant (`2026-12-18T09:30:00Z`). The labels format it */
  readonly createdAt: string;

  /** When it was last changed, if it was: an ISO instant. It shows the word of `labels.edited` */
  readonly editedAt?: string | null;

  /** The text, in Markdown, with the mentions as `mentionToken` writes them */
  readonly text: string;

  readonly attachments?: readonly AttachmentItem[];

  /** The answers to it, one level deep: a reply to a reply answers the message it hangs from */
  readonly replies?: readonly ThreadMessage[];
}


/* --------
 * Groups
 * -------- */

/** Two messages of one author further apart than this open a new group */
const GROUP_GAP = 30 * 60 * 1000;

export interface ThreadGroup {
  readonly key: string;
  readonly author: ThreadPerson;
  readonly messages: readonly ThreadMessage[];
}

export interface ThreadDay {
  readonly key: string;

  /** The instant of its first message, handed to `labels.day` */
  readonly at: string;

  readonly groups: readonly ThreadGroup[];
}

/** The local day of an instant, `2026-12-18`: a separator falls where the reader's day changes */
export function localDay(iso: string): string {
  const date = new Date(iso);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}


/** Whether a message joins the group of the one before it: same author, same day, close in time, no files before it */
function continues(previous: ThreadMessage, message: ThreadMessage): boolean {
  return previous.author.id === message.author.id
    && localDay(previous.createdAt) === localDay(message.createdAt)
    && Date.parse(message.createdAt) - Date.parse(previous.createdAt) <= GROUP_GAP
    && !previous.attachments?.length;
}


/**
 * The messages in days and groups, in the order they are read. `oldestFirst` is the order of a thread with
 * the composer under it; the other order, the newest first, reverses days, groups and messages alike. The
 * messages are sorted by `createdAt` here, so the caller's order does not matter.
 */
export function groupMessages(messages: readonly ThreadMessage[], oldestFirst: boolean): ThreadDay[] {
  const sorted = [ ...messages ].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

  const days: { key: string; at: string; groups: { key: string; author: ThreadPerson; messages: ThreadMessage[] }[] }[] = [];

  sorted.forEach((message, index) => {
    const day = localDay(message.createdAt);
    let current = days[days.length - 1];

    if (!current || current.key !== day) {
      current = { key: day, at: message.createdAt, groups: [] };
      days.push(current);
    }

    const group = current.groups[current.groups.length - 1];

    if (group && index > 0 && continues(sorted[index - 1], message)) {
      group.messages.push(message);
    }
    else {
      current.groups.push({ key: message.id, author: message.author, messages: [ message ] });
    }
  });

  if (oldestFirst) {
    return days;
  }

  return days.reverse().map((day) => ({
    ...day,
    groups: day.groups.reverse().map((group) => ({ ...group, messages: group.messages.reverse() }))
  }));
}


/** The replies of a message, oldest first whatever the order of the thread: a conversation reads down */
export function sortedReplies(message: ThreadMessage): ThreadMessage[] {
  return [ ...(message.replies ?? []) ].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
}


/* --------
 * Mentions
 * -------- */

/** How many people the list of a mention shows at most */
export const MENTION_LIMIT = 8;

/** A mention being typed: the `@` at `start`, the text typed after it up to the caret at `end` */
export interface MentionQuery {
  readonly start: number;
  readonly end: number;
  readonly search: string;
}

/**
 * The mention typed right before the caret, if any: an `@` at the start of the text or after a space,
 * followed by no space up to the caret. `null` when the caret is anywhere else
 */
export function mentionQueryAt(text: string, caret: number): MentionQuery | null {
  const before = text.slice(0, caret);
  const at = before.lastIndexOf('@');

  if (at < 0 || (at > 0 && !/\s/.test(before[at - 1]))) {
    return null;
  }

  const search = before.slice(at + 1);

  return /\s/.test(search) ? null : { start: at, end: caret, search };
}


/** The people whose name holds the search, accents and case aside, in the order given, at most `MENTION_LIMIT` */
export function mentionCandidates(people: readonly ThreadPerson[], search: string): ThreadPerson[] {
  const query = normalizeForSearch(search);

  return people.filter((person) => normalizeForSearch(person.name).includes(query)).slice(0, MENTION_LIMIT);
}


/** The text with the token of `person` in place of the mention being typed, a space after it, and where the caret goes */
export function insertMention(text: string, query: MentionQuery, person: ThreadPerson): { text: string; caret: number } {
  const token = `${mentionToken(person.name)} `;
  const after = text.slice(query.end).replace(/^ /, '');

  return { text: `${text.slice(0, query.start)}${token}${after}`, caret: query.start + token.length };
}


/**
 * The people the text mentions: those whose token is one of the mentions `Markdown` finds in it, by the same
 * pattern, so what is counted is what is drawn. A mention deleted is not counted, and neither is a shorter
 * name inside a longer one: `@Mario` is not in `@Mario⁠Rossi`
 */
export function mentionedIds(text: string, people: readonly ThreadPerson[]): string[] {
  const found = new Set(findMentions(text));

  return people
    .filter((person) => {
      const token = mentionToken(person.name);

      /** The part of the token a mention covers: all of it, but for a name ending on a full stop */
      const [ drawn ] = findMentions(token);

      return drawn !== undefined && token.startsWith(drawn) && found.has(drawn);
    })
    .map((person) => person.id);
}
