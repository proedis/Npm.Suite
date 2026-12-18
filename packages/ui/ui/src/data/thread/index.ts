/**
 * @proedis/ui/data/thread
 *
 * `Thread`, the messages of a record with the composer that adds one: days, groups by author, replies one
 * level deep, mentions, files, editing in place. Runs on `@base-ui/react`, an optional peer of this
 * package, and on the optional peers of `display/markdown`, `react-markdown` and `remark-gfm`.
 */

export * from './Thread';

export type { ThreadSendRequest } from './ThreadComposer';

export type { ThreadLabels } from './threadLabels';

export type { ThreadEditRequest } from './ThreadMessageView';

export type { ThreadMessage, ThreadPerson } from './threadModel';
