/**
 * @proedis/ui/display/markdown
 *
 * `Markdown`, a text written in Markdown drawn in the look of the package, with the mentions of a
 * thread, and `mentionToken`, which writes one. Runs on `react-markdown` and
 * `remark-gfm`, optional peers of this package.
 */

export * from './Markdown';

export { MENTION_JOINER, mentionToken } from './mentions';
