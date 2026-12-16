'use client';

import * as React from 'react';

import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';

import { useDelayedBusy, useForkRef } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { Spinner } from '../../primitives/Spinner';
import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { CheckGlyph, SearchGlyph } from '../../internal/glyphs';

import { Button } from '../../actions/button/Button';
import {
  LIST_FOOTER,
  LIST_ITEM,
  LIST_ITEMS,
  LIST_MESSAGE,
  LIST_OPTION_BOX,
  LIST_PANEL,
  LIST_POSITIONER,
  LIST_SEARCH,
  LIST_SEARCH_INPUT,
  LIST_SIDE_OFFSET,
  ListFieldEnd
} from '../../actions/list-panel/listPanel';

import { useFieldControl, useNonNativeFieldLabel } from '../field/fieldContext';
import { FieldShell } from '../field-shell/FieldShell';
import {
  LIST_CUSTOM_ITEM_LAYOUT,
  LIST_ITEM_LAYOUT,
  LIST_PANEL_LAYOUT,
  LIST_RETRY,
  ListChips,
  remoteListMessages,
  toggleFromFrame
} from '../list-field/listField';

import type { ComboboxItem, MultipleComboboxProps } from './comboboxTypes';


/* --------
 * Component Definition
 * -------- */

/**
 * The combobox with several values: the closed field of the MultiSelect (chips, "+N", the arrow),
 * and a panel with the search at its top, the values already chosen first and ticked, then the
 * results with their boxes. The footer has only "Clear": "Select all" would pick the first fifty found.
 *
 * The text searched stays after a tick and is reset when the list closes. Backspace in the search does
 * not remove chips: a value goes with its x or from the list. `renderOption` draws a row beside its box;
 * the chips keep the label.
 */
export function MultipleCombobox<TItem extends ComboboxItem = ComboboxItem>(
  props: MultipleComboboxProps<TItem> & { ref?: React.Ref<HTMLButtonElement> }
): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    className,
    disabled = false,
    hasMore = false,
    invalid = false,
    items,
    labels,
    maxChips = 3,
    minChars = 2,
    multiple: _multiple,
    name,
    onInputValueChange,
    onRetry,
    onValueChange,
    readOnly = false,
    ref: forwardedRef,
    renderOption,
    required = false,
    searchError = false,
    searching = false,
    selectedItems,
    size = 'md',
    value,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();
  const showBusy = useDelayedBusy(searching).visible;

  useNonNativeFieldLabel();

  const frameRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const handleTriggerRef = useForkRef(triggerRef, forwardedRef);
  const summaryId = React.useId();


  // ----
  // Internal State
  // ----
  const [ open, setOpen ] = React.useState(false);
  const [ query, setQuery ] = React.useState('');

  /** A value with no record among `selectedItems`: its key is its label, and `renderOption` does not draw it */
  const bare = new Set<ComboboxItem>();

  const chosen: readonly ComboboxItem[] = value === undefined
    ? selectedItems
    : value.map((key) => {
      const record = selectedItems.find((item) => item.value === key);

      if (record) {
        return record;
      }

      const item = { value: key, label: key };

      bare.add(item);

      return item;
    });


  // ----
  // Handlers
  // ----
  const change = (next: readonly ComboboxItem[]): void => {
    onValueChange?.(next.map((item) => item.value), [ ...next ] as TItem[]);
  };

  const search = (text: string): void => {
    setQuery(text);
    onInputValueChange?.(text);
  };

  const handleOpenChange = (next: boolean): void => {
    if (next && (readOnly || disabled || field.disabled)) {
      return;
    }

    if (!next) {
      search('');
    }

    setOpen(next);
  };

  const handleFrameMouseDown = (event: React.MouseEvent<HTMLDivElement>): void => {
    toggleFromFrame(event, '[data-slot=combobox-trigger], [data-slot=combobox-chip-remove]', triggerRef.current, open, handleOpenChange);
  };


  // ----
  // Component Render
  // ----
  const isDisabled = disabled || field.disabled;
  const isInvalid = invalid || field.invalid;
  const inert = readOnly || isDisabled;
  const term = query.trim();
  const underMin = term.length < minChars;

  /* The values first, ticked; then the results that are not already among them */
  let listItems: ComboboxItem[] = [ ...chosen ];

  if (!underMin) {
    listItems = searchError && !searching
      ? [ LIST_RETRY ]
      : [ ...chosen, ...items.filter((item) => !chosen.some((picked) => picked.value === item.value)) ];
  }

  const { message, status } = remoteListMessages({
    term,
    underMin,
    searching,
    busyVisible: showBusy,
    failed     : searchError && !searching,
    count      : items.length,
    empty      : items.length === 0,
    hasMore
  }, labels);

  const chips = (
    <ListChips
      slot={'combobox'}
      items={chosen}
      maxChips={maxChips}
      readOnly={readOnly}
      inert={inert}
      placeholder={labels.placeholder}
      labels={labels}
      onRemove={(item) => change(chosen.filter((picked) => picked.value !== item.value))}
    />
  );


  const frameAttributes = {
    'data-slot': 'combobox',
    size,
    'data-multiple': '',
    invalid : isInvalid,
    readOnly,
    disabled: isDisabled
  };

  const frameClasses = cn(
    'group/list-field relative w-full min-w-60',
    readOnly && 'h-auto min-h-control-md',
    '[&_svg]:shrink-0 [&_svg]:text-muted-foreground',
    baseClasses,
    className
  );

  const summary = <VisuallyHidden id={summaryId}>{chosen.map((item) => item.label).join(', ')}</VisuallyHidden>;

  if (readOnly) {
    return (
      <FieldShell {...frameAttributes} className={frameClasses}>
        <input
          id={rest.id}
          aria-label={rest['aria-label']}
          aria-labelledby={rest['aria-labelledby']}
          readOnly
          value={chosen.map((item) => item.label).join(', ')}
          className={'sr-only'}
          data-field-control={''}
        />
        {chips}
        {name && chosen.map((item) => <input key={item.value} type={'hidden'} name={name} value={item.value} />)}
      </FieldShell>
    );
  }

  return (
    <ComboboxPrimitive.Root
      multiple
      items={listItems}
      filter={null}
      value={[ ...chosen ]}
      onValueChange={(next, details) => {
        const picked = next as ComboboxItem[];

        if (picked.includes(LIST_RETRY)) {
          details.cancel();
          onRetry?.();
          return;
        }

        change(picked);
      }}
      inputValue={query}
      onInputValueChange={(next, details) => {
        /* Only typing changes the search: a tick does not clear it */
        if (details.reason === 'input-change') {
          search(next);
        }
      }}
      itemToStringLabel={(item: ComboboxItem) => item.label}
      itemToStringValue={(item: ComboboxItem) => item.value}
      isItemEqualToValue={(a: ComboboxItem, b: ComboboxItem) => a.value === b.value}
      autoHighlight
      open={open}
      onOpenChange={handleOpenChange}
      modal={false}
      disabled={isDisabled}
      name={name}
    >
      <FieldShell ref={frameRef} {...frameAttributes} className={frameClasses} onMouseDown={handleFrameMouseDown}>
        <ComboboxPrimitive.Trigger
          {...rest}
          ref={handleTriggerRef}
          aria-describedby={[ summaryId, rest['aria-describedby'] ].filter(Boolean).join(' ')}
          aria-required={required || field.required || undefined}
          aria-invalid={isInvalid || undefined}
          data-slot={'combobox-trigger'}
          data-field-control={''}
          className={'absolute inset-0 cursor-pointer data-readonly:cursor-default disabled:cursor-not-allowed data-disabled:cursor-not-allowed rounded-control outline-none'}
        >
          {summary}
        </ComboboxPrimitive.Trigger>
        {chips}
        <ListFieldEnd
          loading={false}
          spinner={null}
          className={'pointer-events-none relative z-10'}
        />
      </FieldShell>

      <ComboboxPrimitive.Status className={'sr-only'}>{status}</ComboboxPrimitive.Status>

      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner anchor={frameRef} sideOffset={LIST_SIDE_OFFSET} className={LIST_POSITIONER}>
          <ComboboxPrimitive.Popup data-slot={'combobox-panel'} render={LIST_PANEL_LAYOUT} className={cn(LIST_PANEL, 'min-w-80')}>
            <Stack data-slot={'combobox-search'} direction={'horizontal'} align={'center'} gap={2} className={LIST_SEARCH}>
              <SearchGlyph />
              <ComboboxPrimitive.Input
                placeholder={labels.placeholder}
                className={LIST_SEARCH_INPUT}
                onKeyDown={(event: React.KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler?: () => void }) => {
                  /* Backspace in an empty search does not remove a chip */
                  if (event.key === 'Backspace' && query === '') {
                    event.preventBaseUIHandler?.();
                  }
                }}
              />
              {showBusy && <Spinner size={'sm'} className={'size-3.5'} />}
            </Stack>

            {message && <div data-slot={'combobox-message'} className={cn(LIST_MESSAGE, 'text-xs')}>{message}</div>}

            <ComboboxPrimitive.List aria-busy={searching || undefined} className={cn(LIST_ITEMS, 'empty:hidden')}>
              {(item: ComboboxItem) => {
                /* A record of the caller: not "Retry", not a value with no record */
                const custom = renderOption !== undefined && item !== LIST_RETRY && !bare.has(item);

                return (
                  <ComboboxPrimitive.Item
                    key={item.value}
                    value={item}
                    disabled={item.disabled}
                    data-slot={'combobox-item'}
                    data-custom={custom ? '' : undefined}
                    render={custom ? LIST_CUSTOM_ITEM_LAYOUT : LIST_ITEM_LAYOUT}
                    className={cn(LIST_ITEM, 'group/option', !custom && (item.code || item.description) && 'min-h-12')}
                  >
                    {item === LIST_RETRY
                      ? <span data-slot={'combobox-retry'} className={'min-w-0 flex-1'}>{labels.retry}</span>
                      : (
                        <React.Fragment>
                          <Stack
                            gap={0}
                            as={'span'}
                            data-slot={'combobox-item-box'}
                            inline
                            direction={'horizontal'}
                            align={'center'}
                            justify={'center'}
                            className={cn(LIST_OPTION_BOX, custom && 'mt-0')}
                            aria-hidden={'true'}
                          >
                            <CheckGlyph />
                          </Stack>
                          {custom ? (
                            <span data-slot={'combobox-item-text'} className={'min-w-0 flex-1'}>
                              {renderOption(item as TItem, { selected: chosen.some((picked) => picked.value === item.value) })}
                            </span>
                          ) : (
                            <Stack gap={0} as={'span'} data-slot={'combobox-item-text'} className={'min-w-0 flex-1'}>
                              <span data-slot={'combobox-item-label'}>{item.label}</span>
                              {(item.code || item.description) && (
                                <span className={'text-xs text-muted-foreground'}>
                                  {[ item.code, item.description ].filter(Boolean).join(' · ')}
                                </span>
                              )}
                            </Stack>
                          )}
                        </React.Fragment>
                      )}
                  </ComboboxPrimitive.Item>
                );
              }}
            </ComboboxPrimitive.List>

            {!underMin && hasMore && !searching && !searchError && (
              <div data-slot={'combobox-too-many'} className={cn(LIST_MESSAGE, 'text-xs')}>{labels.tooMany(items.length)}</div>
            )}

            <Stack data-slot={'combobox-footer'} direction={'horizontal'} align={'center'} justify={'between'} gap={1} className={LIST_FOOTER}>
              <span />
              <Button size={'sm'} fill={'subtle'} tone={'primary'} disabled={chosen.length === 0} onClick={() => change([])}>
                {labels.clearAll}
              </Button>
            </Stack>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );

}

MultipleCombobox.displayName = 'MultipleCombobox';
