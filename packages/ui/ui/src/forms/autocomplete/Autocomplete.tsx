'use client';

import * as React from 'react';

import { Autocomplete as AutocompletePrimitive } from '@base-ui/react/autocomplete';

import { useDelayedBusy } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { bindable } from '../../core/binding';
import { cn } from '../../core/cn';

import { Spinner } from '../../primitives/Spinner';

import { isPresent } from '../../internal/presence';

import {
  LIST_ITEM,
  LIST_ITEMS,
  LIST_MESSAGE,
  LIST_PANEL,
  LIST_POSITIONER,
  LIST_SIDE_OFFSET,
  matchesSearch
} from '../../actions/list-panel/listPanel';

import { useFieldControl } from '../field/fieldContext';
import { FieldShell } from '../field-shell/FieldShell';
import { LIST_ITEM_LAYOUT, LIST_PANEL_LAYOUT } from '../list-field/listField';
import { TEXT_CONTROL_TEXT } from '../text-control/textControl';

import type { BaseProps } from '../../core/base';
import type { BoundValue } from '../../core/binding';

import type { TextControlSize } from '../text-control/textControl';


/* --------
 * Types Definition
 * -------- */

export type AutocompleteSize = TextControlSize;

/** Who narrows the suggestions to the text: the field (`contains`), or a server that already did (`none`) */
export type AutocompleteFilter = 'contains' | 'none';

export interface AutocompleteLabels {
  /** "Searching…", shown only when the answer is slow */
  readonly searching: string;

  /** Announced on arrival: "5 streets suggested" */
  readonly results: (count: number) => string;

  /** A quiet line when the suggestions cannot be loaded: "Suggestions unavailable". The text stays usable */
  readonly error: string;
}

export interface StrictAutocompleteProps extends BaseProps {
  /** The text, `''` while empty. Any text: a suggestion only helps to write it */
  value?: string;
  defaultValue?: string;

  /** Every change of the text, typed or written by a suggestion */
  onValueChange?: (text: string) => void;

  /** The suggestions, as texts: a list of the caller's, or the results of a search for the text */
  suggestions: readonly string[];

  /**
   * `contains` keeps the suggestions holding the text, case and accents aside; `none` shows them as they
   * are, for results a server already searched. Defaults to `contains`
   */
  filter?: AutocompleteFilter;

  /** Under this many characters nothing is suggested. Defaults to `1` */
  minChars?: number;

  /** The suggestions shown at most, the rest reached by typing more. Absent: all of them */
  maxResults?: number;

  /** A search is on its way: debouncing or travelling */
  searching?: boolean;

  /** The search failed: a quiet line says so, and the text stays usable */
  searchError?: boolean;

  /** `sm` in a table row or a filter bar, `md` in forms, `lg` for sign-in and empty states. Defaults to `md` */
  size?: AutocompleteSize;

  /** An icon before the text. Not clickable */
  leading?: React.ReactNode;

  /** The error state. Inside a `Field` with an `error` it is on already */
  invalid?: boolean;

  readOnly?: boolean;
  disabled?: boolean;

  /** The texts of the list and of a screen reader, searching, the count, the failure: no visible string ships here */
  labels: AutocompleteLabels;

  /** The input, the element a form focuses on an error */
  ref?: React.Ref<HTMLInputElement>;

  /** Classes for the frame, last so they win */
  className?: string;
}

export type AutocompleteProps = StrictAutocompleteProps & Omit<
  React.ComponentProps<'input'>,
  keyof StrictAutocompleteProps | 'children' | 'size' | 'type' | 'onChange'
>;


/* --------
 * Helpers
 * -------- */

function sameText(a: string, b: string): boolean {
  return a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
}


/* --------
 * Component Definition
 * -------- */

function AutocompleteBase(props: AutocompleteProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    className,
    defaultValue,
    disabled = false,
    filter = 'contains',
    invalid = false,
    labels,
    leading,
    maxResults,
    minChars = 1,
    onValueChange,
    readOnly = false,
    ref,
    searchError = false,
    searching = false,
    size = 'md',
    suggestions,
    value,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();
  const showBusy = useDelayedBusy(searching).visible;

  const frameRef = React.useRef<HTMLDivElement>(null);


  // ----
  // Internal State
  // ----
  const [ ownText, setOwnText ] = React.useState(defaultValue ?? '');
  const [ wantsOpen, setWantsOpen ] = React.useState(false);


  // ----
  // Derived State
  // ----
  const text = value ?? ownText;
  const term = text.trim();
  const underMin = term.length < minChars;
  const failed = searchError && !searching;

  const isDisabled = disabled || field.disabled;
  const isInvalid = invalid || field.invalid;

  /* A suggestion equal to the text adds nothing: it is already written */
  let shown: string[] = [];

  if (!underMin && !failed) {
    shown = suggestions.filter((suggestion) => (
      !sameText(suggestion, term) && (filter === 'none' || matchesSearch(suggestion, term))
    ));

    if (maxResults !== undefined) {
      shown = shown.slice(0, maxResults);
    }
  }

  let message: React.ReactNode = null;

  /* Quiet, not the red of an error: the text typed is still a value, so nothing is wrong with the field */
  if (!underMin && failed) {
    message = labels.error;
  }
  else if (!underMin && showBusy && shown.length === 0) {
    message = labels.searching;
  }

  /* No suggestion is not an error: a text never written before is a text all the same, so the list closes */
  const open = wantsOpen && !readOnly && (shown.length > 0 || message !== null);

  let status = '';

  if (!underMin && !searching) {
    status = failed ? labels.error : (shown.length > 0 ? labels.results(shown.length) : '');
  }


  // ----
  // Handlers
  // ----
  const write = (next: string): void => {
    setOwnText(next);
    onValueChange?.(next);
  };

  /* Base UI empties the text on Esc with the list closed: here the text is the value, and Esc leaves it to the container */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler?: () => void }): void => {
    rest.onKeyDown?.(event);

    if (event.key === 'Escape' && !open) {
      event.preventBaseUIHandler?.();
    }
  };


  // ----
  // Component Render
  // ----
  return (
    <AutocompletePrimitive.Root
      items={shown}
      filter={null}
      value={text}
      onValueChange={(next) => write(next)}
      open={open}
      onOpenChange={(next) => setWantsOpen(next)}
      modal={false}
      disabled={isDisabled}
      readOnly={readOnly}
    >
      <FieldShell
        ref={frameRef}
        data-slot={'autocomplete'}
        size={size}
        invalid={isInvalid}
        readOnly={readOnly}
        disabled={isDisabled}
        leading={leading}
        trailing={showBusy ? <Spinner data-slot={'autocomplete-spinner'} size={'sm'} className={size === 'sm' ? 'size-3.5' : undefined} /> : undefined}
        className={cn('cursor-text', baseClasses, className)}
      >
        <AutocompletePrimitive.Input
          {...rest}
          ref={ref}
          aria-required={field.required || undefined}
          aria-invalid={isInvalid || undefined}
          data-slot={'autocomplete-input'}
          data-field-control={''}
          onKeyDown={handleKeyDown}
          className={cn('frame-line min-w-0 flex-1 bg-transparent outline-none', TEXT_CONTROL_TEXT)}
        />
      </FieldShell>

      <AutocompletePrimitive.Status data-slot={'autocomplete-status'} className={'sr-only'}>{status}</AutocompletePrimitive.Status>

      <AutocompletePrimitive.Portal>
        <AutocompletePrimitive.Positioner anchor={frameRef} sideOffset={LIST_SIDE_OFFSET} className={LIST_POSITIONER}>
          <AutocompletePrimitive.Popup data-slot={'autocomplete-panel'} render={LIST_PANEL_LAYOUT} className={LIST_PANEL}>
            {isPresent(message) && (
              <div data-slot={'autocomplete-message'} className={cn(LIST_MESSAGE, 'text-xs')}>{message}</div>
            )}

            <AutocompletePrimitive.List aria-busy={searching || undefined} className={cn(LIST_ITEMS, 'empty:hidden')}>
              {(suggestion: string) => (
                <AutocompletePrimitive.Item
                  key={suggestion}
                  value={suggestion}
                  data-slot={'autocomplete-item'}
                  render={LIST_ITEM_LAYOUT}
                  className={LIST_ITEM}
                >
                  <span data-slot={'autocomplete-item-label'} className={'min-w-0 flex-1'}>{suggestion}</span>
                </AutocompletePrimitive.Item>
              )}
            </AutocompletePrimitive.List>
          </AutocompletePrimitive.Popup>
        </AutocompletePrimitive.Positioner>
      </AutocompletePrimitive.Portal>
    </AutocompletePrimitive.Root>
  );

}

AutocompleteBase.displayName = 'Autocomplete';


/**
 * A text with suggestions: the value is what is typed, and a suggestion only helps to write it. The
 * street of an address among the streets already written, a city, a tag in use.
 *
 * ```tsx
 * <Field label={'Street'}>
 *   <Autocomplete value={street} onValueChange={setStreet} suggestions={streets} labels={autocompleteLabels} />
 * </Field>
 * ```
 *
 * On Base UI's `Autocomplete`. Where the value must be a record, the field is a `Combobox`; here a
 * text no suggestion holds is a value all the same, and nothing is reported when there is none: the
 * list simply closes.
 *
 * The suggestions are texts. A list of the caller's is narrowed by the field (`filter` `contains`,
 * case and accents aside); the results of a search, `useSearchQuery` of `@proedis/react-query` fed with
 * the text, are shown as they arrive with `filter={'none'}`, `searching` and `searchError`. A
 * suggestion equal to the text is not shown.
 *
 * The arrows highlight a suggestion without touching the text, Enter or a press writes it, Esc closes
 * the list and, with the list closed, leaves the text as it is (Base UI would empty it). Nothing is
 * highlighted on its own, so Enter without the arrows keeps the text typed. The spinner and
 * "searching" appear only past 300ms; the count of suggestions is announced on arrival.
 *
 * Bound as `text`, with `''` as the empty value: it takes the place of a `TextInput`.
 *
 * Needs `@base-ui/react`, an optional peer of this package.
 *
 * Slots: `autocomplete` (the frame, with `data-size`, `data-invalid`, `data-status`, `data-readonly`,
 * `data-disabled`), `autocomplete-input`, `autocomplete-leading`, `autocomplete-trailing` (around the
 * spinner), `autocomplete-spinner`, `autocomplete-status`, `autocomplete-panel`, `autocomplete-message`,
 * `autocomplete-item`, `autocomplete-item-label`.
 */
export const Autocomplete = bindable(AutocompleteBase, {
  kind: 'text',
  bind: (field: BoundValue<string>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? '',
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
