'use client';

import * as React from 'react';

import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { Input } from '@base-ui/react/input';

import { useForkRef } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { ClearGlyph, SearchGlyph } from '../../internal/glyphs';

import { IconButton } from '../../actions/button/IconButton';
import {
  LIST_FOOTER,
  LIST_MESSAGE,
  LIST_PANEL,
  LIST_POSITIONER,
  LIST_SEARCH,
  LIST_SEARCH_INPUT,
  LIST_SIDE_OFFSET,
  ListFieldEnd,
  matchesSearch
} from '../../actions/list-panel/listPanel';

import { useFieldControl, useNonNativeFieldLabel } from '../field/fieldContext';
import { FieldShell } from '../field-shell/FieldShell';
import { LIST_PANEL_LAYOUT, toggleFromFrame } from '../list-field/listField';
import { TEXT_CONTROL_TEXT } from '../text-control/textControl';

import type { BaseProps } from '../../core/base';

import type { TextControlSize } from '../text-control/textControl';


/*
 * The field behind ColorPicker and IconPicker: one choice among swatches laid out in a grid, which the
 * two share down to the search, the keyboard and the footer that names the swatch under the pointer.
 * Private to the package, reached by relative path: the two public components are thin, each with its
 * own options, labels and binding, the way DatePicker and RangeDatePicker share `datePickerField`.
 *
 * Always Base UI's `Combobox`, in its `grid` mode, and always with the search at the top of the panel:
 * Base UI asks for a Select wherever no input is rendered, and its Select has no grid. A swatch has no
 * text of its own, so each cell carries its label for a screen reader, and the footer shows it.
 */


/* --------
 * Types Definition
 * -------- */

/** One swatch: what is saved, and its name */
export interface SwatchOption {
  readonly value: string;
  readonly label: string;

  /** Out of reach. A value no longer offered is still passed, disabled, so the field shows its name */
  readonly disabled?: boolean;
}

/** The texts the two pickers share */
export interface SwatchFieldLabels {
  /** The placeholder of the search at the top of the panel */
  readonly search: string;

  /** The line that replaces a grid with nothing in it */
  readonly noResults: string;

  /** Name and tooltip of the button that empties the field */
  readonly clear: string;
}

/** What the two pickers share: everything but the options, how a swatch is drawn and their texts */
export interface CommonSwatchFieldProps extends BaseProps {
  /** The `value` of the chosen option, or `null` for empty */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;

  /** A short invitation, "Choose". Not an example and not the label again */
  placeholder?: string;

  /** Defaults to `md` */
  size?: TextControlSize;

  /** Swatches per row of the grid. Defaults to 8 */
  columns?: number;

  /** No button to empty the field. Inside a field with a required label it is on already */
  required?: boolean;

  /** The name the value is submitted under */
  name?: string;

  /** The error state. Inside a `Field` with an `error` it is on already */
  invalid?: boolean;

  /** Reachable and submitted; it does not open */
  readOnly?: boolean;

  disabled?: boolean;

  /** Classes for the frame, last so they win */
  className?: string;
}

/**
 * The frame takes `className` and the shared props; the native props and the ref reach the button
 * that opens the panel, the element that takes the focus: `id`, `aria-*`, `onBlur` for a form library.
 */
export type SwatchFieldTriggerProps = Omit<
  React.ComponentProps<'button'>,
  keyof CommonSwatchFieldProps | 'ref' | 'children' | 'value' | 'defaultValue' | 'onChange' | 'type'
>;

/** The private field: the props of either picker, with how its swatches are drawn */
export interface SwatchFieldProps<TOption extends SwatchOption> extends CommonSwatchFieldProps, SwatchFieldTriggerProps {
  /** The prefix of every slot: `color-picker`, `icon-picker` */
  slot: string;

  options: readonly TOption[];

  labels: SwatchFieldLabels & {
    /** Past `maxResults`, under the grid: "Type to find 1,540 more" */
    readonly moreResults?: (count: number) => string;
  };

  /** The swatches drawn at most, the rest reached by the search. Absent: all of them */
  maxResults?: number;

  /** The swatch of an option, in a cell of the grid or beside its name in the field */
  renderSwatch: (option: TOption, place: 'cell' | 'value') => React.ReactNode;

  /**
   * An option made of the text typed in the search, offered first in the grid when it is one: a colour
   * typed as a hex. `null` when the text makes none
   */
  typedOption?: (query: string) => TOption | null;

  /** The option of a value that is not among `options`, so the field still shows it: a typed colour */
  outsideOption?: (value: string) => TOption | null;
}


/* --------
 * Constants Definition
 * -------- */

const DEFAULT_COLUMNS = 8;

const TRIGGER_LAYOUT = <Stack gap={2} as={'button'} direction={'horizontal'} align={'center'} />;

const TRIGGER = [
  'h-full min-w-0 flex-1 bg-transparent text-start outline-none',
  'cursor-pointer data-readonly:cursor-default disabled:cursor-not-allowed data-disabled:cursor-not-allowed'
].join(' ');

const VALUE = 'min-w-0 flex-1 truncate data-placeholder:text-placeholder';

/** The rows of the grid scroll past six of them, so the cut one says there is more */
const GRID = 'max-h-60 overflow-y-auto scrollbar-thin p-0.5 outline-none';

/**
 * A cell: square, its swatch centred, with the corner of an item of a list. Under the pointer or the
 * arrows it takes the surface of a highlighted item; the chosen one is ringed in `primary`.
 */
const CELL = [
  'relative aspect-square min-w-0 flex-1 cursor-pointer rounded-list-item outline-none select-none',
  'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
  'data-selected:outline-2 data-selected:outline-solid data-selected:-outline-offset-2 data-selected:outline-primary',
  'data-disabled:cursor-not-allowed data-disabled:opacity-50'
].join(' ');


/* --------
 * Helpers
 * -------- */

/**
 * The narrowest panel that keeps a cell 32px wide: under a narrow field (the colour and the icon of a type,
 * side by side in a form) a panel as wide as the field shrank the eight cells to the size of the icon, and
 * the icons touched. In steps of `--spacing`: 8 a cell, 1 the gap between two, 2 the padding of the panel
 * and 1 that of the grid. The panel may stick out of its field, never out of the room there is beside it,
 * and never under the 160px of every list. An inline style, because the columns are a prop.
 */
function panelMinWidth(columns: number): string {
  const steps = (columns * 8) + (columns - 1) + 2 + 1;

  return `min(var(--available-width), max(calc(var(--spacing) * 40), calc(var(--spacing) * ${steps})))`;
}

/** The options in rows of `columns`: the grid of Base UI reads its rows from the DOM */
function inRows<T>(options: readonly T[], columns: number): T[][] {
  const rows: T[][] = [];

  for (let start = 0; start < options.length; start += columns) {
    rows.push(options.slice(start, start + columns));
  }

  return rows;
}


/* --------
 * Component Definition
 * -------- */

/**
 * The field of ColorPicker and IconPicker, see their documentation. Generic in the option, so each
 * picker draws its own swatch from its own shape of option.
 */
export function SwatchField<TOption extends SwatchOption>(
  props: SwatchFieldProps<TOption> & { ref?: React.Ref<HTMLButtonElement> }
): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    className,
    columns = DEFAULT_COLUMNS,
    defaultValue = null,
    disabled = false,
    invalid = false,
    labels,
    maxResults,
    name,
    onValueChange,
    options,
    placeholder,
    outsideOption,
    readOnly = false,
    ref: forwardedRef,
    renderSwatch,
    required = false,
    size = 'md',
    slot,
    typedOption,
    value,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();

  useNonNativeFieldLabel();

  const frameRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const handleTriggerRef = useForkRef(triggerRef, forwardedRef);


  // ----
  // Internal State
  // ----
  const [ ownValue, setOwnValue ] = React.useState<string | null>(defaultValue);
  const [ open, setOpen ] = React.useState(false);
  const [ query, setQuery ] = React.useState('');
  const [ highlighted, setHighlighted ] = React.useState<TOption | null>(null);

  const current = value !== undefined ? value : ownValue;
  const selected = options.find((option) => option.value === current)
    ?? (current !== null && outsideOption ? outsideOption(current) : null);

  const isDisabled = disabled || field.disabled;
  const isInvalid = invalid || field.invalid;
  const isRequired = required || field.required;
  const canClear = !isRequired && !readOnly && !isDisabled && current !== null;


  // ----
  // Handlers
  // ----
  const change = (next: string | null): void => {
    if (value === undefined) {
      setOwnValue(next);
    }

    onValueChange?.(next);
  };

  const handleOpenChange = (next: boolean): void => {
    if (next && readOnly) {
      return;
    }

    if (!next) {
      setQuery('');
      setHighlighted(null);
    }

    setOpen(next);
  };

  /** The whole frame opens the panel, but the clear button */
  const handleFrameMouseDown = (event: React.MouseEvent<HTMLDivElement>): void => {
    toggleFromFrame(event, `[data-slot=${slot}-trigger], [data-slot=${slot}-clear]`, triggerRef.current, open, handleOpenChange);
  };

  /* Delete and Backspace on the closed field empty an optional one, as on a Select */
  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>): void => {
    rest.onKeyDown?.(event);

    if (!open && canClear && !event.ctrlKey && !event.metaKey && !event.altKey && (event.key === 'Delete' || event.key === 'Backspace')) {
      event.preventDefault();
      change(null);
    }
  };


  // ----
  // Component Render
  // ----
  const found = options.filter((option) => matchesSearch(option.label, query));
  const listed = maxResults === undefined ? found : found.slice(0, maxResults);
  const hidden = found.length - listed.length;

  /*
   * The option the typed text makes comes first: the option of the list with that value when there is
   * one (a hex typed for a colour that has a name), else the typed one
   */
  const typed = query && typedOption ? typedOption(query) : null;
  const typedFirst = typed && (options.find((option) => option.value === typed.value) ?? typed);
  const shown = typedFirst ? [ typedFirst, ...listed.filter((option) => option !== typedFirst) ] : listed;

  const frameClasses = cn('group/list-field w-full min-w-0', baseClasses, className);

  const frameAttributes = {
    'data-slot': slot,
    size,
    invalid : isInvalid,
    readOnly,
    disabled: isDisabled
  };

  const valueContent = selected && (
    <Stack
      gap={0}
      as={'span'}
      data-slot={`${slot}-value-swatch`}
      inline
      direction={'horizontal'}
      align={'center'}
      justify={'center'}
      aria-hidden={'true'}
      className={'shrink-0'}
    >
      {renderSwatch(selected, 'value')}
    </Stack>
  );

  /* Read only: the name is selectable and the value is submitted, and nothing opens */
  if (readOnly) {
    return (
      <FieldShell {...frameAttributes} className={frameClasses} leading={valueContent || undefined}>
        <Input
          id={rest.id}
          aria-label={rest['aria-label']}
          aria-labelledby={rest['aria-labelledby']}
          aria-describedby={rest['aria-describedby']}
          readOnly
          value={selected?.label ?? ''}
          data-slot={`${slot}-value`}
          data-field-control={''}
          className={cn('frame-line min-w-0 flex-1 truncate bg-transparent outline-none', TEXT_CONTROL_TEXT)}
        />
        {name && <input type={'hidden'} name={name} value={current ?? ''} />}
      </FieldShell>
    );
  }

  const clearButton = canClear && (
    <IconButton
      label={labels.clear}
      icon={<ClearGlyph />}
      tabIndex={-1}
      size={size === 'sm' ? 'sm' : 'md'}
      data-slot={`${slot}-clear`}
      className={'size-6 rounded-sm'}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => {
        change(null);
        triggerRef.current?.focus();
      }}
    />
  );

  /* The name under the footer: the swatch under the pointer or the arrows, else the chosen one */
  const named = highlighted ?? selected;

  return (
    <ComboboxPrimitive.Root
      grid
      items={shown as TOption[]}
      filter={null}
      value={selected}
      onValueChange={(next) => change((next as TOption | null)?.value ?? null)}
      itemToStringLabel={(option: TOption) => option.label}
      itemToStringValue={(option: TOption) => option.value}
      isItemEqualToValue={(a: TOption, b: TOption) => a.value === b.value}
      inputValue={query}
      onInputValueChange={setQuery}
      onItemHighlighted={(option) => setHighlighted((option as TOption | undefined) ?? null)}
      autoHighlight
      open={open}
      onOpenChange={handleOpenChange}
      modal={false}
      disabled={isDisabled}
      name={name}
    >
      <FieldShell ref={frameRef} {...frameAttributes} className={frameClasses} onMouseDown={handleFrameMouseDown}>
        <ComboboxPrimitive.Trigger
          ref={handleTriggerRef}
          {...rest}
          aria-required={isRequired || undefined}
          aria-invalid={isInvalid || undefined}
          data-slot={`${slot}-trigger`}
          data-field-control={''}
          render={TRIGGER_LAYOUT}
          className={TRIGGER}
          onKeyDown={handleTriggerKeyDown}
        >
          {valueContent}
          <span data-slot={`${slot}-value`} data-placeholder={selected ? undefined : ''} className={VALUE}>
            {selected ? selected.label : placeholder}
          </span>
        </ComboboxPrimitive.Trigger>

        <ListFieldEnd loading={false} spinner={null} className={'[&_svg]:text-muted-foreground'}>{clearButton}</ListFieldEnd>
      </FieldShell>

      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner anchor={frameRef} sideOffset={LIST_SIDE_OFFSET} className={LIST_POSITIONER}>
          <ComboboxPrimitive.Popup
            data-slot={`${slot}-panel`}
            render={LIST_PANEL_LAYOUT}
            className={LIST_PANEL}
            style={{ minWidth: panelMinWidth(columns) }}
          >
            <Stack data-slot={`${slot}-search`} direction={'horizontal'} align={'center'} gap={2} className={LIST_SEARCH}>
              <SearchGlyph />
              <ComboboxPrimitive.Input data-slot={`${slot}-search-input`} placeholder={labels.search} className={LIST_SEARCH_INPUT} />
            </Stack>

            <ComboboxPrimitive.Empty data-slot={`${slot}-empty`} className={cn(LIST_MESSAGE, 'empty:hidden')}>
              {labels.noResults}
            </ComboboxPrimitive.Empty>

            <ComboboxPrimitive.List data-slot={`${slot}-grid`} render={<Stack gap={1} />} className={cn(GRID, shown.length === 0 && 'hidden')}>
              {inRows(shown, columns).map((row) => (
                <ComboboxPrimitive.Row
                  key={row[0].value}
                  data-slot={`${slot}-row`}
                  render={<Stack direction={'horizontal'} gap={1} />}
                >
                  {row.map((option) => (
                    <ComboboxPrimitive.Item
                      key={option.value}
                      value={option}
                      disabled={option.disabled}
                      data-slot={`${slot}-cell`}
                      render={<Stack gap={0} direction={'horizontal'} align={'center'} justify={'center'} />}
                      className={CELL}
                    >
                      {renderSwatch(option, 'cell')}
                      <VisuallyHidden>{option.label}</VisuallyHidden>
                    </ComboboxPrimitive.Item>
                  ))}

                  {/* The last row keeps the width of a cell: empty places, never stretched swatches */}
                  {Array.from({ length: columns - row.length }, (_, index) => (
                    <span key={`place-${index}`} aria-hidden={'true'} className={'aspect-square min-w-0 flex-1'} />
                  ))}
                </ComboboxPrimitive.Row>
              ))}
            </ComboboxPrimitive.List>

            {(named || hidden > 0) && (
              <Stack
                data-slot={`${slot}-footer`}
                direction={'horizontal'}
                align={'center'}
                justify={'between'}
                gap={2}
                className={cn(LIST_FOOTER, 'px-3 text-xs text-muted-foreground')}
              >
                {/* The name is the cell's own for a screen reader: here it is for the eye */}
                <span data-slot={`${slot}-footer-name`} aria-hidden={'true'} className={'min-w-0 truncate font-medium text-foreground'}>
                  {named?.label}
                </span>
                {hidden > 0 && labels.moreResults && (
                  <span data-slot={`${slot}-footer-more`} className={'shrink-0'}>{labels.moreResults(hidden)}</span>
                )}
              </Stack>
            )}
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );

}
