'use client';

import * as React from 'react';

import { bindable } from '../../core/binding';

import { SwatchField } from '../swatch-field/swatchField';

import type { BoundValue } from '../../core/binding';

import type { CommonSwatchFieldProps, SwatchFieldLabels, SwatchFieldTriggerProps, SwatchOption } from '../swatch-field/swatchField';


/* --------
 * Types Definition
 * -------- */

/** One colour of the product: what is saved, its name, and how it is painted */
export interface ColorOption extends SwatchOption {
  /**
   * The CSS colour the swatch is painted with. Absent, `value` itself: right for a hex an API saves
   * (`'#3B82F6'`), while a name the product maps to its theme says it here (`'var(--color-blue-500)'`)
   */
  readonly color?: string;
}

export interface ColorPickerLabels extends SwatchFieldLabels {
  /** With `allowCustom`, the name of a colour typed as a hex, in the grid and in the field: "Custom #1A2B3C" */
  readonly custom?: (hex: string) => string;
}

export interface StrictColorPickerProps extends CommonSwatchFieldProps {
  /** The colours to choose from. The package ships no palette: the colours are the product's */
  options: readonly ColorOption[];

  /** The texts of the search, the empty grid and the clear button */
  labels: ColorPickerLabels;

  ref?: React.Ref<HTMLButtonElement>;
}

/**
 * `allowCustom` lets a colour be typed as a hex in the search, besides the options: it is offered first in
 * the grid and saved as `#RRGGBB`, uppercase. Defaults to `false`, since a palette is often the point. With it,
 * `labels.custom` is required: a typed colour has no name of its own
 */
export type ColorPickerCustomValueProps =
  | { allowCustom?: false }
  | { allowCustom: true; labels: ColorPickerLabels & Required<Pick<ColorPickerLabels, 'custom'>> };

export type ColorPickerProps = StrictColorPickerProps & ColorPickerCustomValueProps & Omit<SwatchFieldTriggerProps, 'allowCustom'>;


/* --------
 * Constants Definition
 * -------- */

/** A hex colour, with or without its `#`, of three or six digits */
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;


/* --------
 * Helpers
 * -------- */

/**
 * A text read as a hex colour, as Orbit saves one: `#RRGGBB`, uppercase, a short form spelt out.
 * `'#abc'` is `'#AABBCC'`, `'1a2b3c'` is `'#1A2B3C'`; anything else is `null`
 */
function toHex(text: string): string | null {
  const digits = HEX.exec(text.trim())?.[1];

  if (!digits) {
    return null;
  }

  const full = digits.length === 3 ? [ ...digits ].map((digit) => digit + digit).join('') : digits;

  return `#${full.toUpperCase()}`;
}

/**
 * A swatch: a disc of the colour, with a hairline so a colour close to the surface stays visible. The
 * colour comes from the data, so it is an inline style: no class can name it.
 */
function renderColor(option: ColorOption, place: 'cell' | 'value'): React.ReactNode {
  return (
    <span
      data-slot={'color-picker-swatch'}
      className={place === 'cell' ? 'size-5 rounded-full border border-border' : 'size-4 rounded-full border border-border'}
      style={{ backgroundColor: option.color ?? option.value }}
    />
  );
}


/* --------
 * Component Definition
 * -------- */

/**
 * One colour among the product's, from a grid of swatches: the colour of a type, of a category, of a
 * vehicle. The value is the `value` of the option, a string saved as it is, or `null`.
 *
 * ```tsx
 * <Field label={'Colour'}>
 *   <ColorPicker
 *     options={[ { value: '#3B82F6', label: 'Blue' }, { value: '#EF4444', label: 'Red' } ]}
 *     value={color} onValueChange={setColor} placeholder={'Choose'} labels={colorLabels}
 *   />
 * </Field>
 * ```
 *
 * The field shows the swatch and its name; the panel a grid of swatches, `columns` per row, with the
 * search at its top (by name) and the name of the swatch under the pointer or the arrows at its foot.
 * The arrows move in two dimensions, Enter chooses, Esc closes. An optional field with a value has a
 * button that empties it, and Delete or Backspace on the closed field do the same. Unless `allowCustom`,
 * what can be saved is what the options offer; with it, a hex typed in the search is offered first in
 * the grid, and a saved hex that is not among the options still shows its swatch in the field.
 *
 * Needs `@base-ui/react`, an optional peer of this package.
 *
 * Slots: `color-picker` (the frame, with `data-size` and the states), `color-picker-trigger`,
 * `color-picker-value-swatch`, `color-picker-value`, `color-picker-clear`, `list-field-end`,
 * `list-chevron`, `color-picker-panel`, `color-picker-search`, `color-picker-search-input`,
 * `color-picker-empty`, `color-picker-grid`, `color-picker-row`, `color-picker-cell` (with
 * `data-highlighted`, `data-selected`, `data-disabled`), `color-picker-swatch`, `color-picker-footer`,
 * `color-picker-footer-name`.
 */
function ColorPickerBase(props: ColorPickerProps): React.ReactNode {
  const { allowCustom = false, ...others } = props;
  const { labels } = others;

  /* A typed hex becomes an option of its own, named by the product; the value saved is the hex */
  const custom = (text: string): ColorOption | null => {
    const hex = allowCustom ? toHex(text) : null;

    return hex && labels.custom ? { value: hex, label: labels.custom(hex) } : null;
  };

  return (
    <SwatchField<ColorOption>
      {...others}
      slot={'color-picker'}
      renderSwatch={renderColor}
      typedOption={allowCustom ? custom : undefined}
      outsideOption={allowCustom ? custom : undefined}
    />
  );
}

ColorPickerBase.displayName = 'ColorPicker';

/** Bound to a form through `binding`: one option, `null` when empty */
export const ColorPicker = bindable(ColorPickerBase, {
  kind: 'option',
  bind: (field: BoundValue<string | null>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? null,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
