'use client';

import * as React from 'react';

import { bindable } from '../../core/binding';

import { SwatchField } from '../swatch-field/swatchField';

import type { BoundValue } from '../../core/binding';

import type { CommonSwatchFieldProps, SwatchFieldLabels, SwatchFieldTriggerProps, SwatchOption } from '../swatch-field/swatchField';


/* --------
 * Types Definition
 * -------- */

/** One icon: the name that is saved, and the name a person reads */
export type IconOption = SwatchOption;

export interface IconPickerLabels extends SwatchFieldLabels {
  /** Past `maxResults`, at the foot of the grid: "Type to find 1,540 more" */
  readonly moreResults: (count: number) => string;
}

export interface StrictIconPickerProps extends CommonSwatchFieldProps {
  /** Every icon that can be chosen, by name. The package imports no icon library */
  options: readonly IconOption[];

  /**
   * Draws the icon of a name, called only for the icons in view: a list of a thousand names costs a
   * thousand strings, not a thousand elements. Sized by the picker
   */
  renderIcon: (value: string) => React.ReactNode;

  /** The icons drawn at most, the rest reached by the search. Defaults to 64 */
  maxResults?: number;

  /** The texts of the search, the empty grid, the clear button and the icons left out */
  labels: IconPickerLabels;

  ref?: React.Ref<HTMLButtonElement>;
}

export type IconPickerProps = StrictIconPickerProps & SwatchFieldTriggerProps;


/* --------
 * Constants Definition
 * -------- */

const DEFAULT_MAX_RESULTS = 64;


/* --------
 * Component Definition
 * -------- */

/**
 * One icon from a grid: the icon of a type, of a category, of a page. The value is the name of the icon,
 * a string saved as it is, or `null`; how a name becomes an icon is the application's, through
 * `renderIcon`, so the package carries no icon library.
 *
 * ```tsx
 * <Field label={'Icon'}>
 *   <IconPicker
 *     options={ICON_NAMES}                                   // [ { value: 'truck', label: 'Truck' }, … ]
 *     renderIcon={(name) => <DynamicIcon name={name} />}
 *     value={icon} onValueChange={setIcon} placeholder={'Choose'} labels={iconLabels}
 *   />
 * </Field>
 * ```
 *
 * The panel draws at most `maxResults` icons, in the order of the options, and says how many more the
 * search reaches; the search matches the names, ignoring case and accents. The arrows move in two
 * dimensions, Enter chooses, Esc closes; the name of the icon under the pointer or the arrows is at the
 * foot of the grid. An optional field with a value has a button that empties it, and Delete or Backspace
 * on the closed field do the same.
 *
 * Needs `@base-ui/react`, an optional peer of this package.
 *
 * Slots: `icon-picker` (the frame, with `data-size` and the states), `icon-picker-trigger`,
 * `icon-picker-value-swatch`, `icon-picker-value`, `icon-picker-clear`, `list-field-end`, `list-chevron`,
 * `icon-picker-panel`, `icon-picker-search`, `icon-picker-search-input`, `icon-picker-empty`,
 * `icon-picker-grid`, `icon-picker-row`, `icon-picker-cell` (with `data-highlighted`, `data-selected`,
 * `data-disabled`), `icon-picker-icon`, `icon-picker-footer`, `icon-picker-footer-name`,
 * `icon-picker-footer-more`.
 */
function IconPickerBase(props: IconPickerProps): React.ReactNode {
  const { maxResults = DEFAULT_MAX_RESULTS, renderIcon, ...others } = props;

  const renderSwatch = (option: IconOption, place: 'cell' | 'value'): React.ReactNode => (
    <span
      data-slot={'icon-picker-icon'}
      className={place === 'cell' ? '[&_svg]:size-5' : '[&_svg]:size-4 [&_svg]:text-foreground'}
    >
      {renderIcon(option.value)}
    </span>
  );

  return <SwatchField<IconOption> {...others} slot={'icon-picker'} maxResults={maxResults} renderSwatch={renderSwatch} />;
}

IconPickerBase.displayName = 'IconPicker';

/** Bound to a form through `binding`: one option, `null` when empty */
export const IconPicker = bindable(IconPickerBase, {
  kind: 'option',
  bind: (field: BoundValue<string | null>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? null,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
