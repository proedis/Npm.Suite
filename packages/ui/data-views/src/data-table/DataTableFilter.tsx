'use client';

import * as React from 'react';

import { Stack } from '@proedis/ui/layout';

import { MultiSelect } from '@proedis/ui/forms/multi-select';
import { NumberInput } from '@proedis/ui/forms/number-input';
import { SearchInput } from '@proedis/ui/forms/search-input';
import { Select } from '@proedis/ui/forms/select';

import { RangeDatePicker } from '@proedis/dates/range-date-picker';

import type { DataTableColumn, DataTableFilterLabels, DataTableFilterValue, DataTableRange } from './dataTableTypes';


/* --------
 * Types Definition
 * -------- */

export interface DataTableFilterProps<TData> {
  /** A column with a `filter` */
  column: DataTableColumn<TData>;

  /** The value in effect, `undefined` when the filter is empty */
  value: DataTableFilterValue | undefined;

  onValueChange: (value: DataTableFilterValue | undefined) => void;

  /** How long typing waits before the text applies. Defaults to 300ms */
  delay?: number;

  labels: DataTableFilterLabels;
  yes: string;
  no: string;
}


/* --------
 * Constants Definition
 * -------- */

const BOOLEAN_VALUES = { yes: 'true', no: 'false' } as const;

const NO_RANGE: DataTableRange<number> = {};


/* --------
 * Parts
 * -------- */

/**
 * A text applied once typing stops: every key would otherwise be a request for a server table and a
 * pass over every row for a client one. A value from outside (cleared with the others) replaces what
 * was typed. The text filter of a column and the search of the toolbar.
 */
export function DebouncedSearch(props: {
  name: string;
  value: string;
  delay: number;
  clear: string;
  placeholder?: string;
  className?: string;
  onValueChange: (value: string) => void;
}): React.ReactNode {
  const { className, clear, delay, name, onValueChange, placeholder, value } = props;

  const [ draft, setDraft ] = React.useState(value);
  const [ seen, setSeen ] = React.useState(value);

  if (seen !== value) {
    setSeen(value);
    setDraft(value);
  }

  React.useEffect(
    () => {
      if (draft === value) {
        return undefined;
      }

      const timer = window.setTimeout(() => onValueChange(draft), delay);

      return () => window.clearTimeout(timer);
    },
    [ delay, draft, onValueChange, value ]
  );

  return (
    <SearchInput
      size={'sm'}
      aria-label={name}
      placeholder={placeholder}
      value={draft}
      onValueChange={setDraft}
      labels={{ clear }}
      className={className}
    />
  );
}


/* --------
 * Component Definition
 * -------- */

/**
 * The control of one column in the row of filters, from the kind of its filter. Private to the
 * package: the DataTable draws one per column with a `filter`.
 */
export function DataTableFilter<TData>(props: DataTableFilterProps<TData>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { column, delay = 300, labels, no, onValueChange, value, yes } = props;


  // ----
  // Component Render
  // ----
  const { filter } = column;
  const name = labels.filter(column.header);

  if (!filter) {
    return null;
  }

  switch (filter.kind) {
    case 'text':
      return (
        <DebouncedSearch
          name={name}
          value={typeof value === 'string' ? value : ''}
          delay={delay}
          clear={labels.clear}
          onValueChange={onValueChange}
          className={'w-full'}
        />
      );

    case 'options':
      return (
        <MultiSelect
          size={'sm'}
          aria-label={name}
          options={filter.options}
          value={Array.isArray(value) ? value : []}
          onValueChange={onValueChange}
          maxChips={1}
          labels={labels.options}
          className={'w-full'}
        />
      );

    case 'boolean':
      return (
        <Select
          size={'sm'}
          aria-label={name}
          placeholder={labels.any}
          options={[ { value: BOOLEAN_VALUES.yes, label: yes }, { value: BOOLEAN_VALUES.no, label: no } ]}
          value={typeof value === 'boolean' ? String(value) : null}
          onValueChange={(next) => onValueChange(next === null ? undefined : next === BOOLEAN_VALUES.yes)}
          labels={{ search: '', noResults: '', clear: labels.clear }}
          className={'w-full'}
        />
      );

    case 'number': {
      const range = typeof value === 'object' && value !== null && !Array.isArray(value) ? value as DataTableRange<number> : NO_RANGE;

      return (
        <Stack direction={'horizontal'} align={'center'} gap={'xs'} data-slot={'data-table-filter-range'}>
          <NumberInput
            size={'sm'}
            aria-label={`${name}, ${labels.from}`}
            placeholder={labels.from}
            value={range.from ?? null}
            onValueChange={(from) => onValueChange({ ...range, from: from ?? undefined })}
            className={'min-w-0 flex-1'}
          />
          <NumberInput
            size={'sm'}
            aria-label={`${name}, ${labels.to}`}
            placeholder={labels.to}
            value={range.to ?? null}
            onValueChange={(to) => onValueChange({ ...range, to: to ?? undefined })}
            className={'min-w-0 flex-1'}
          />
        </Stack>
      );
    }

    case 'date': {
      const range = typeof value === 'object' && value !== null && !Array.isArray(value) ? value as DataTableRange<string> : {};

      return (
        <RangeDatePicker
          size={'sm'}
          aria-label={name}
          allowOpenRange
          value={{ from: range.from ?? null, to: range.to ?? null }}
          onValueChange={(next) => onValueChange({ from: next.from ?? undefined, to: next.to ?? undefined })}
          labels={labels.dates}
          className={'w-full'}
        />
      );
    }

    default:
      return null;
  }

}

DataTableFilter.displayName = 'DataTableFilter';
