'use client';

import * as React from 'react';

import { Stack } from '@proedis/ui/layout';

import { VisuallyHidden } from '@proedis/ui/primitives';

import { Button } from '@proedis/ui/actions/button';

import { Badge } from '@proedis/ui/display/badge';

import { Dialog } from '@proedis/ui/overlays/dialog';

import { DataTable } from '../data-table/DataTable';
import { DEFAULT_PAGE_SIZES, initialState, isCellContent, valueText } from '../data-table/dataTableState';

import { draftOf, rowsOf, sameDraft, selectionOf, withSelection } from './modalSelectorDraft';

import type { DataTableProps } from '../data-table/DataTable';
import type { DataTableColumn, DataTableRowState, DataTableState, DataTableStateChange } from '../data-table/dataTableTypes';

import type { ModalSelectorDraft } from './modalSelectorDraft';
import type {
  ModalSelectorProps,
  ModalSelectorUnavailable,
  MultipleModalSelectorProps,
  SingleModalSelectorProps
} from './modalSelectorTypes';


/* --------
 * Helpers
 * -------- */

/** Whether what `onConfirm` returned is a promise to wait for */
function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof value === 'object' && value !== null && typeof (value as { then?: unknown }).then === 'function';
}

/**
 * The first column of data with the note of a row that cannot be chosen after its value: the caller's
 * column is not changed, a new one wraps its `cell`. A cell drawn as an item takes the note at its end
 */
function notedColumn<Row>(
  column: DataTableColumn<Row>,
  blocked: (row: Row) => ModalSelectorUnavailable | undefined
): DataTableColumn<Row> {
  const cell = (row: Row): React.ReactNode | ReturnType<NonNullable<DataTableColumn<Row>['cell']>> => {
    const drawn = column.cell === undefined ? valueText(column.value?.(row)) : column.cell(row);
    const reason = blocked(row);

    if (reason === undefined) {
      return drawn;
    }

    const note = (
      <React.Fragment>
        <Badge size={'sm'} aria-hidden={'true'} className={'shrink-0'} data-slot={'modal-selector-note'}>{reason.note}</Badge>
        <VisuallyHidden data-slot={'modal-selector-reason'}>{reason.reason}</VisuallyHidden>
      </React.Fragment>
    );

    if (isCellContent(drawn)) {
      return { ...drawn, trailing: <React.Fragment>{drawn.trailing}{note}</React.Fragment> };
    }

    return (
      <Stack as={'span'} direction={'horizontal'} align={'center'} gap={'xs'} className={'min-w-0'} data-slot={'modal-selector-noted'}>
        <span className={'min-w-0 truncate'} data-slot={'modal-selector-value'}>{drawn}</span>
        {note}
      </Stack>
    );
  };

  return { ...column, cell } as DataTableColumn<Row>;
}


/* --------
 * Component Definition
 * -------- */

/**
 * The choice of one row or of many from a table in a dialog: a `Dialog` of ui with a `DataTable` in its
 * body, the search, the filters, the pages and the errors of loading being the table's.
 *
 * ```tsx
 * <ModalSelector
 *   multiple
 *   open={open}
 *   onOpenChange={setOpen}
 *   title={'Add vehicle types'}
 *   columns={columns}
 *   rows={types}
 *   rowKey={(type) => type.id}
 *   rowName={(type) => type.code}
 *   value={[]}
 *   unavailable={(type) => (taken.has(type.id) ? { note: 'Already there', reason: 'Already on the service' } : undefined)}
 *   confirmLabel={(count) => `Add ${count}`}
 *   onConfirm={(chosen) => save(chosen)}
 *   discard={discard}
 *   empty={'No type'}
 *   labels={labels}
 * />
 * ```
 *
 * The choice is a draft, started again from `value` at every opening and handed to `onConfirm` as rows:
 * a row chosen on a page stays chosen on the next. `multiple` puts a box on every row, the box of the
 * header choosing the page, a press anywhere on the row ticking it too, and asks before closing on a
 * draft that differs from `value` (`discard`); without it a press on a row chooses it, marked.
 * `mode="server"` hands the request to the caller's `state`, which never receives the choice.
 * `unavailable` keeps a row out of the choice with its note. `onConfirm` may return a promise: the dialog
 * waits under its veil, closes when it resolves, and keeps the draft with `labels.confirmError` when it
 * rejects. `labels.chosen` shows the rows chosen alone.
 *
 * Parts with a slot: `modal-selector` (the body, with `data-mode` and `data-chosen-only`),
 * `modal-selector-summary` (the start of the footer), `modal-selector-count`, `modal-selector-show-chosen`,
 * `modal-selector-confirm`, and on a row that cannot be chosen `modal-selector-noted` (its first value with
 * the note), `modal-selector-value`, `modal-selector-note` and `modal-selector-reason`; and those of `Dialog`
 * and `DataTable` around and inside. No text ships: every word is in `labels`, `empty` and the props.
 *
 * Two signatures, many rows first: on a union of props the type of the rows was inferred from the
 * `onConfirm` of the other choice, an array taken for a row (measured on the platform).
 */
export function ModalSelector<Row>(props: MultipleModalSelectorProps<Row>): React.ReactNode;
export function ModalSelector<Row>(props: SingleModalSelectorProps<Row>): React.ReactNode;
export function ModalSelector<Row>(props: ModalSelectorProps<Row>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    busy,
    cards,
    className,
    columns,
    confirmLabel,
    description,
    empty,
    error,
    filters,
    icon,
    iconTone,
    labels,
    onOpenChange,
    onRetry,
    open,
    returnFocus,
    rowKey,
    rowName,
    rows,
    size = 'lg',
    title,
    unavailable
  } = props;

  const multiple = props.multiple === true;
  const server = props.mode === 'server';
  const value = props.multiple === true ? props.value : props.value === null ? [] : [ props.value ];


  // ----
  // State
  // ----
  const [ draft, setDraft ] = React.useState<ModalSelectorDraft<Row>>(() => draftOf(value, rowKey));
  const [ wasOpen, setWasOpen ] = React.useState(open);
  const [ ownState, setOwnState ] = React.useState(() => initialState(DEFAULT_PAGE_SIZES));
  const [ chosenState, setChosenState ] = React.useState(() => initialState(DEFAULT_PAGE_SIZES));
  const [ chosenOnly, setChosenOnly ] = React.useState(false);
  const [ confirming, setConfirming ] = React.useState(false);
  const [ failed, setFailed ] = React.useState(false);

  /** Every opening starts again from the value, the first page and no search */
  if (open !== wasOpen) {
    setWasOpen(open);

    if (open) {
      setDraft(draftOf(value, rowKey));
      setOwnState(initialState(DEFAULT_PAGE_SIZES));
      setChosenOnly(false);
      setFailed(false);
    }
  }

  /** The rows chosen alone: the draft, in memory, whatever the mode */
  const showingChosen = multiple && chosenOnly && draft.size > 0 && labels.chosen !== undefined;
  const tableRows = showingChosen ? rowsOf(draft) : rows;
  const given: DataTableState = showingChosen ? chosenState : props.mode === 'server' ? props.state : ownState;
  const tableState: DataTableState = { ...given, selection: selectionOf(draft) };

  const valueKeys = new Set(value.map(rowKey));

  /** Why a row cannot be chosen; a row of the value always can */
  const blocked = (row: Row): ModalSelectorUnavailable | undefined => (
    unavailable === undefined || valueKeys.has(rowKey(row)) ? undefined : unavailable(row)
  );


  // ----
  // Handlers
  // ----
  /** A change of the choice goes to the draft, the rest to whoever keeps the request */
  const handleStateChange = (next: DataTableState, change: DataTableStateChange): void => {
    if (change === 'selection') {
      const nextDraft = withSelection(draft, next.selection, tableRows ?? [], rowKey);

      setDraft(nextDraft);

      if (nextDraft.size === 0) {
        setChosenOnly(false);
      }

      return;
    }

    if (showingChosen) {
      setChosenState(next);
    }
    else if (props.mode === 'server') {
      props.onStateChange({ ...next, selection: props.state.selection }, change);
    }
    else {
      setOwnState(next);
    }
  };

  /**
   * A press anywhere on a row: in a choice of one it chooses the row, in a choice of many it ticks or unticks
   * it, as its box does. The box keeps its own press, which the row does not forward
   */
  const handleRowOpen = (row: Row): void => {
    const key = rowKey(row);

    if (blocked(row) !== undefined) {
      return;
    }

    if (!multiple) {
      setDraft(new Map([ [ key, row ] ]));
      return;
    }

    const next = new Map(draft);

    if (!next.delete(key)) {
      next.set(key, row);
    }

    setDraft(next);

    if (next.size === 0) {
      setChosenOnly(false);
    }
  };

  const handleShowChosen = (): void => {
    if (!showingChosen) {
      setChosenState(initialState(DEFAULT_PAGE_SIZES));
    }

    setChosenOnly(!showingChosen);
  };

  const handleConfirm = (): void => {
    const chosen = rowsOf(draft);
    const [ first ] = chosen;

    if (first === undefined) {
      return;
    }

    setFailed(false);

    const result = props.multiple === true ? props.onConfirm(chosen) : props.onConfirm(first);

    if (!isThenable(result)) {
      onOpenChange(false);
      return;
    }

    setConfirming(true);
    result.then(
      () => {
        setConfirming(false);
        onOpenChange(false);
      },
      () => {
        setConfirming(false);
        setFailed(true);
      }
    );
  };


  // ----
  // Table
  // ----
  const rowState = (row: Row): DataTableRowState => ({
    disabled   : blocked(row) !== undefined,
    highlighted: !multiple && draft.has(rowKey(row))
  });

  const [ firstColumn, ...otherColumns ] = columns;
  const tableColumns = unavailable === undefined || firstColumn === undefined
    ? columns
    : [ notedColumn(firstColumn, blocked), ...otherColumns ];

  const tableLabels = labels.table;

  /*
   * The unions of `DataTable` tie each feature to its words, which the labels of the selector hold
   * optionally: the props are put together here, each feature given only with its words, and checked by hand
   */
  const table = {
    caption      : labels.caption,
    columns      : tableColumns,
    rows         : tableRows,
    rowKey,
    rowName,
    rowState,
    state        : tableState,
    onStateChange: handleStateChange,
    busy         : showingChosen ? false : busy,
    error        : showingChosen ? undefined : error,
    onRetry      : showingChosen || tableLabels.retry === undefined ? undefined : onRetry,
    filters      : showingChosen || tableLabels.filters === undefined ? undefined : filters,
    cards,
    empty,
    paginate     : tableLabels.pagination !== undefined,
    mode         : server && !showingChosen ? 'server' : 'client',
    total        : server && !showingChosen ? props.total : undefined,
    selectable   : multiple,
    onRowOpen    : handleRowOpen,
    labels       : { ...tableLabels, selection: multiple && labels.selection !== undefined ? labels.selection : undefined }
  } as DataTableProps<Row>;


  // ----
  // Component Render
  // ----
  const count = draft.size;
  const dirty = props.multiple === true
    ? { dirty: !sameDraft(draft, props.value, rowKey), discard: props.discard }
    : { dirty: false as const };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      icon={icon}
      iconTone={iconTone}
      size={size}
      returnFocus={returnFocus}
      busy={confirming ? 'submit' : false}
      error={failed ? labels.confirmError : undefined}
      labels={labels.dialog}
      className={className}
      {...dirty}
      footerStart={(
        <Stack direction={'horizontal'} align={'center'} gap={'sm'} wrap data-slot={'modal-selector-summary'}>
          <span data-slot={'modal-selector-count'} aria-live={'polite'} className={'text-sm text-muted-foreground'}>
            {labels.selected(count)}
          </span>
          {multiple && labels.chosen !== undefined && (
            <Button
              size={'sm'}
              fill={'ghost'}
              tone={'secondary'}
              disabled={count === 0}
              onClick={handleShowChosen}
              data-slot={'modal-selector-show-chosen'}
            >
              {showingChosen ? labels.chosen.all : labels.chosen.show}
            </Button>
          )}
        </Stack>
      )}
      footer={(
        <React.Fragment>
          <Dialog.Cancel>{labels.cancel}</Dialog.Cancel>
          <Button disabled={count === 0} onClick={handleConfirm} data-slot={'modal-selector-confirm'}>
            {confirmLabel(count)}
          </Button>
        </React.Fragment>
      )}
    >
      <Stack
        gap={'sm'}
        data-slot={'modal-selector'}
        data-mode={multiple ? 'multiple' : 'single'}
        data-chosen-only={showingChosen || undefined}
      >
        <DataTable {...table} />
      </Stack>
    </Dialog>
  );

}

ModalSelector.displayName = 'ModalSelector';
