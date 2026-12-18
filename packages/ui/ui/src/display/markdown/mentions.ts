/* --------
 * Constants Definition
 * -------- */

/**
 * The character that joins the words of a name inside a mention: U+2060, the word joiner. It is
 * invisible and is no space, so `@Mario⁠Rossi` stays one token for the text, for the server and for the
 * pattern below, and a line never breaks inside it
 */
export const MENTION_JOINER = '\u2060';

/**
 * A mention: an `@` that does not follow a letter, a digit or another `@` (so an email address is not
 * one), then a name that starts on a letter or a digit. The words of the name are joined by the joiner and
 * may hold any character but a space and an `@`, so `@Anna⁠(HR)`, `@Ufficio⁠R&D` and `@Acme⁠/⁠Sales` are one
 * mention each. The last word ends on a letter or a digit, so the comma, the full stop or the bracket after
 * a name is not part of it, or on a bracket it opened itself: `(cc @Anna⁠(HR))` takes `(HR)` and leaves the
 * last bracket to the sentence. The one source of a mention: Markdown draws what it finds, the thread
 * counts the same (`findMentions`)
 */
const MENTION_PATTERN = new RegExp([
  /** The `@`, not inside a word, before a letter or a digit */
  String.raw`(?<![\p{L}\p{N}_@])@(?=[\p{L}\p{N}])`,

  /** The words before the last one, each closed by the joiner */
  String.raw`(?:[^\s@\u2060]+\u2060)*`,

  /** The last word, ending on a letter or a digit, or on a bracket it opened */
  String.raw`(?:[^\s@\u2060()[\]{}]*[\p{L}\p{N}]|[^\s@\u2060]*\([^\s@\u2060()]*\))`
].join(''), 'gu');

/** The nodes whose text is never a mention: the text of a link is the link's, code is code */
const SKIPPED = new Set([ 'link', 'linkReference', 'inlineCode', 'code', 'html' ]);

/** The classes of a mention, literal so the scanner finds them */
const MENTION_CLASSES = [ 'font-semibold', 'text-primary' ];


/* --------
 * Types Definition
 * -------- */

/** The part of a node of mdast the plugins read: declared here, so the package names no `@types/mdast` */
export interface MarkdownNode {
  type: string;
  value?: string;
  children?: MarkdownNode[];
  data?: object;
}


/* --------
 * Helpers
 * -------- */

/**
 * The token of a mention, as the text of a message holds it: `@` and the name, its spaces turned into
 * the word joiner.
 *
 * ```ts
 * mentionToken('Mario Rossi'); // '@Mario⁠Rossi', one token
 * ```
 */
export function mentionToken(name: string): string {
  return `@${name.trim().replace(/\s+/g, MENTION_JOINER)}`;
}


/**
 * The mentions of a text, as their tokens, in the order they are written: what `mentions` draws. A name
 * whose token holds no mention (one starting with a bracket) is never found, so it is never drawn
 */
export function findMentions(text: string): string[] {
  return Array.from(text.matchAll(MENTION_PATTERN), (match) => match[0]);
}


/** A text node split around its mentions, each mention drawn as a `span` with the joiner shown as a space */
function splitMentions(value: string): MarkdownNode[] | null {
  const parts: MarkdownNode[] = [];
  let last = 0;

  for (const match of value.matchAll(MENTION_PATTERN)) {
    if (match.index > last) {
      parts.push({ type: 'text', value: value.slice(last, match.index) });
    }

    /** `hName` turns the text into an element while mdast becomes hast, keeping the text inside it */
    parts.push({
      type : 'text',
      value: match[0].replaceAll(MENTION_JOINER, ' '),
      data : {
        hName      : 'span',
        hProperties: { dataSlot: 'markdown-mention', className: MENTION_CLASSES }
      }
    });

    last = match.index + match[0].length;
  }

  if (!parts.length) {
    return null;
  }

  if (last < value.length) {
    parts.push({ type: 'text', value: value.slice(last) });
  }

  return parts;
}


/** Walks the tree and replaces every text node holding a mention with its parts */
function markMentions(node: MarkdownNode): void {
  if (!node.children || SKIPPED.has(node.type)) {
    return;
  }

  node.children = node.children.flatMap((child) => {
    if (child.type === 'text' && child.value) {
      return splitMentions(child.value) ?? [ child ];
    }

    markMentions(child);

    return [ child ];
  });
}


/**
 * The remark plugin that draws mentions. Written on the tree of mdast and not on the rendered children,
 * so a mention is found in a heading, a list, a cell of a table or a bold run alike, and never in code
 */
export function remarkMentions(): (tree: MarkdownNode) => void {
  return markMentions;
}
