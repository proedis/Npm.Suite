import type { DataTableSelection } from '../data-table/dataTableTypes';


/* --------
 * Types Definition
 * -------- */

/** The rows a person chose in the dialog and has not confirmed, by key, in the order they were chosen */
export type ModalSelectorDraft<Row> = ReadonlyMap<string, Row>;


/* --------
 * Draft
 * -------- */

/** The draft a dialog opens with: the rows of its value, by key */
export function draftOf<Row>(rows: readonly Row[], rowKey: (row: Row) => string): ModalSelectorDraft<Row> {
  return new Map(rows.map((row) => [ rowKey(row), row ]));
}

/** The choice the table draws from a draft: the keys named, never "every row but" */
export function selectionOf<Row>(draft: ModalSelectorDraft<Row>): DataTableSelection {
  return { all: false, ids: [ ...draft.keys() ] };
}

/**
 * The draft after the table reported a new choice. The table reports the whole choice, so a key missing
 * from it leaves the draft even when its row is on another page; a key added takes its row from those on
 * screen, and is ignored when no row has it. `all` never comes from a table with no bar, and is ignored.
 */
export function withSelection<Row>(
  draft: ModalSelectorDraft<Row>,
  next: DataTableSelection,
  onScreen: readonly Row[],
  rowKey: (row: Row) => string
): ModalSelectorDraft<Row> {
  const chosen = new Set(next.ids);
  const result = new Map([ ...draft ].filter(([ key ]) => chosen.has(key)));

  for (const row of onScreen) {
    const key = rowKey(row);

    if (chosen.has(key) && !result.has(key)) {
      result.set(key, row);
    }
  }

  return result;
}

/** Whether a draft holds the same rows as a value, whatever their order */
export function sameDraft<Row>(draft: ModalSelectorDraft<Row>, rows: readonly Row[], rowKey: (row: Row) => string): boolean {
  return draft.size === rows.length && rows.every((row) => draft.has(rowKey(row)));
}

/** The rows of a draft, in the order they were chosen */
export function rowsOf<Row>(draft: ModalSelectorDraft<Row>): readonly Row[] {
  return [ ...draft.values() ];
}
