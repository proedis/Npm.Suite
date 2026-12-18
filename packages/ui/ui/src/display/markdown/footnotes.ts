import type { MarkdownNode } from './mentions';


/* --------
 * Types Definition
 * -------- */

/** A footnote of GitHub as mdast holds it: the call `[^1]` and its definition `[^1]: …`, both with their label */
interface FootnoteNode extends MarkdownNode {
  label?: string | null;
  identifier?: string;
}


/* --------
 * Helpers
 * -------- */

/** What a footnote is called in the text: its label as written, `[1]` */
function marker(node: FootnoteNode): string {
  return `[${node.label ?? node.identifier ?? ''}]`;
}


/**
 * A definition turned into its blocks, where it was written: the marker opens its first paragraph, or a
 * paragraph of its own when the definition starts with a list or a quote
 */
function definitionBlocks(node: FootnoteNode): MarkdownNode[] {
  const [ first, ...others ] = node.children ?? [];
  const opening: MarkdownNode = { type: 'text', value: `${marker(node)} ` };

  if (first?.type === 'paragraph') {
    return [ { ...first, children: [ opening, ...(first.children ?? []) ] }, ...others ];
  }

  return [ { type: 'paragraph', children: [ { type: 'text', value: marker(node) } ] }, ...(first ? [ first ] : []), ...others ];
}


/** Walks the tree and replaces every call with its marker and every definition with its blocks */
function flattenFootnotes(node: MarkdownNode): void {
  if (!node.children) {
    return;
  }

  node.children = node.children.flatMap((child): MarkdownNode[] => {
    if (child.type === 'footnoteReference') {
      return [ { type: 'text', value: marker(child) } ];
    }

    if (child.type === 'footnoteDefinition') {
      const blocks = definitionBlocks(child);

      blocks.forEach(flattenFootnotes);

      return blocks;
    }

    flattenFootnotes(child);

    return [ child ];
  });
}


/**
 * The remark plugin that keeps the footnotes of GitHub as text. Left to themselves, they would become a
 * section of their own at the end, with a heading in English ("Footnotes"), a link back named "Back to
 * reference 1" and ids that repeat in every message of a thread. Here a call is its marker, `[1]`, and a
 * definition stays where it was written, a paragraph opened by the same marker: no text is lost, no word
 * is added and no id is written
 */
export function remarkFootnotesAsText(): (tree: MarkdownNode) => void {
  return flattenFootnotes;
}
