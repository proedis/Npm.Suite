import { describe, expect, it } from 'vitest';

import { draftOf, rowsOf, sameDraft, selectionOf, withSelection } from './modalSelectorDraft';


/* --------
 * Fixtures
 * -------- */

interface Item { readonly id: string; readonly name: string }

const A: Item = { id: 'a', name: 'Alpha' };
const B: Item = { id: 'b', name: 'Beta' };
const C: Item = { id: 'c', name: 'Gamma' };
const D: Item = { id: 'd', name: 'Delta' };

const keyOf = (item: Item): string => item.id;

const keys = (draft: ReadonlyMap<string, Item>): string[] => [ ...draft.keys() ];


/* --------
 * Tests
 * -------- */

describe('the draft of the ModalSelector', () => {
  it('starts from the rows of the value, in their order', () => {
    expect(keys(draftOf([ A, B ], keyOf))).toEqual([ 'a', 'b' ]);
    expect(selectionOf(draftOf([ A, B ], keyOf))).toEqual({ all: false, ids: [ 'a', 'b' ] });
  });

  it('takes a key added from the rows on screen, and keeps a row of another page', () => {
    const draft = withSelection(draftOf([ A ], keyOf), { all: false, ids: [ 'a', 'c' ] }, [ C, D ], keyOf);

    expect(keys(draft)).toEqual([ 'a', 'c' ]);
    expect(draft.get('c')).toBe(C);
    expect(draft.get('a')).toBe(A);
  });

  it('drops a key the table no longer names, even off screen', () => {
    const draft = withSelection(draftOf([ A, C ], keyOf), { all: false, ids: [ 'c' ] }, [ C ], keyOf);

    expect(keys(draft)).toEqual([ 'c' ]);
  });

  it('ignores a key with no row', () => {
    const draft = withSelection(draftOf([ A ], keyOf), { all: false, ids: [ 'a', 'z' ] }, [], keyOf);

    expect(keys(draft)).toEqual([ 'a' ]);
  });

  it('ignores "every row but", reading its keys alone', () => {
    const draft = withSelection(draftOf([ A ], keyOf), { all: true, ids: [] }, [ A, B ], keyOf);

    expect(draft.size).toBe(0);
  });

  it('compares with a value whatever the order', () => {
    expect(sameDraft(draftOf([ A, B ], keyOf), [ B, A ], keyOf)).toBe(true);
    expect(sameDraft(draftOf([ A ], keyOf), [ A, B ], keyOf)).toBe(false);
    expect(sameDraft(draftOf([], keyOf), [], keyOf)).toBe(true);
  });

  it('hands the rows back in the order they were chosen', () => {
    const removed = withSelection(draftOf([ A, B ], keyOf), { all: false, ids: [ 'b' ] }, [ A, B ], keyOf);
    const added = withSelection(removed, { all: false, ids: [ 'b', 'a' ] }, [ A, B ], keyOf);

    expect(rowsOf(added)).toEqual([ B, A ]);
  });
});
