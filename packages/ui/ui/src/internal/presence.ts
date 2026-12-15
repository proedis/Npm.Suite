import type * as React from 'react';


/*
 * Whether a slot holds something, written once. Private to the package.
 */


/* --------
 * Constants
 * -------- */

/**
 * What a value that is not there shows, where a label of the component does not name another: a plain
 * hyphen (Matteo Ballarini, 2026-12-01). It used to be an em dash written in the code, the one visible
 * text the package wrote itself, and a mark products read as the tell of generated text. `Detail` and
 * the cells of `Table` take their own through `labels`, next to the text a screen reader reads instead.
 */
export const EMPTY_MARK = '-';


/* --------
 * Helpers
 * -------- */

/**
 * Whether a node renders anything. `null`, `undefined`, `false` and the empty string render nothing,
 * so the part built around them would be an empty box: a footer with no buttons, a description with
 * no text, a row with nothing in it. `0` renders, so it is present.
 */
export function isPresent(node: React.ReactNode): boolean {
  return node !== null && node !== undefined && node !== false && node !== '';
}
