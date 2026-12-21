'use client';

import * as React from 'react';

import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';

import { useForkRef } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { bindable } from '../../core/binding';
import { cn } from '../../core/cn';

import { Spinner } from '../../primitives/Spinner';

import { isPresent } from '../../internal/presence';

import { useFieldControl } from '../field/fieldContext';
import { FieldShell } from '../field-shell/FieldShell';
import { TEXT_CONTROL_TEXT } from '../text-control/textControl';

import { acceptsTyping, cleanPaste, separatorsOf, widthClass } from './numberText';

import type { BaseProps } from '../../core/base';
import type { BoundValue } from '../../core/binding';

import type { TextControlSize } from '../text-control/textControl';

import type { NumberRules } from './numberText';


/* --------
 * Types Definition
 * -------- */

export interface StrictNumberInputProps extends BaseProps {
  /** The value: a number, or `null` for empty. Empty is not zero */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;

  /** Defaults to 0: negatives are asked for */
  min?: number;

  /** No maximum when absent */
  max?: number;

  /** What an arrow adds or takes away. Defaults to 1; Shift with an arrow is ten steps */
  step?: number;

  /** Decimals admitted and shown. Defaults to 0 */
  decimals?: number;

  /** The language of separators and grouping, the same the value is read with elsewhere */
  locale?: string;

  /** The unit after the value: kg, €, %. A long one widens the field by a step */
  suffix?: React.ReactNode;

  /**
   * Fills its column, the value still at the end beside its unit; off, as wide as the largest number admitted.
   * Defaults to `false`
   */
  block?: boolean;

  /** The same three heights as a TextInput. Defaults to `md` */
  size?: TextControlSize;

  /** The error state. Inside a `Field` with an `error` it is on already */
  invalid?: boolean;

  readOnly?: boolean;
  disabled?: boolean;

  /**
   * How a screen reader names the kind of control ("number field"). Base UI writes it in English;
   * without this prop the attribute is removed rather than left in the wrong language.
   */
  roleDescription?: string;

  /** The name it is submitted under */
  name?: string;

  /** Classes for the frame, last so they win */
  className?: string;
}

/** `loadingLabel` is required with `loading`: the spinner takes the place of the unit */
export type NumberInputLoadingProps =
  | { loading?: false; loadingLabel?: string }
  | { loading: true; loadingLabel: string };

/**
 * The frame takes `className`, the shared props, `id` and `name`; everything else an `<input>` accepts
 * reaches the text, the element that takes the focus: `placeholder`, `aria-*`, `onBlur` for a form
 * library, `autoFocus`.
 */
export type NumberInputProps = StrictNumberInputProps & NumberInputLoadingProps & Omit<
  React.ComponentProps<'input'>,
  keyof StrictNumberInputProps | 'size' | 'type' | 'children' | 'ref' | 'onChange' | 'min' | 'max' | 'step'
>;


/* --------
 * Helpers
 * -------- */

/** Text replacing the selection, announced to React as typed */
function insertText(input: HTMLInputElement, text: string): void {
  input.setRangeText(text, input.selectionStart ?? input.value.length, input.selectionEnd ?? input.value.length, 'end');
  input.dispatchEvent(new Event('input', { bubbles: true }));
}


/* --------
 * Component Definition
 * -------- */

/**
 * The field for a number: a text field with the value on the right, next to its unit. No buttons:
 * the value is typed, or moved with the arrow keys.
 *
 * ```tsx
 * <Field span={2} label={'Weight'} description={'Up to 5,000 kg'}>
 *   <NumberInput value={weight} onValueChange={setWeight} max={5000} decimals={2} suffix={'kg'} locale={'it-IT'} />
 * </Field>
 * ```
 *
 * On Base UI's `NumberField`, with what the design system wants different:
 *
 * - the format arrives on leaving the field or with Enter, never while typing, grouped always;
 * - a typed character that would not make a number does not enter: the group separator, a second
 *   decimal separator, a digit past `decimals`, a minus when negatives are not allowed. The numpad
 *   decimal key writes the decimal separator of the language;
 * - a paste is taken whole or not at all, after dropping spaces and the field's own unit;
 * - a value out of range stays as it is, in error: never corrected in silence;
 * - the wheel does not change the value, Home and End move the caret, Alt does not make a smaller
 *   step.
 *
 * The width follows the largest number admitted, from 96 to 160px: half a number is another number. With
 * `block` it fills its column instead, the value still at the end beside its unit.
 *
 * Slots: `number-input` (the frame, with `data-size`, `data-block` and the states), `number-input-control`,
 * `number-input-suffix`, `number-input-spinner`.
 */
const NumberInputBase = React.forwardRef<HTMLInputElement, NumberInputProps>((props, ref) => {

  // ----
  // Props Deconstruct
  // ----
  const {
    block = false,
    className,
    decimals = 0,
    defaultValue,
    disabled = false,
    id,
    invalid = false,
    loading = false,
    loadingLabel,
    locale,
    max,
    min = 0,
    name,
    onValueChange,
    readOnly = false,
    roleDescription,
    size = 'md',
    step = 1,
    suffix,
    value,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();

  const inputRef = React.useRef<HTMLInputElement | null>(null);


  // ----
  // Memoized Data
  // ----
  const rules = React.useMemo<NumberRules>(() => ({
    separators   : separatorsOf(locale),
    decimals,
    allowNegative: min < 0
  }), [ locale, decimals, min ]);

  const format = React.useMemo<Intl.NumberFormatOptions>(() => ({
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    /* `true` leaves a four digit number ungrouped in Italian: 1248,50 */
    useGrouping          : 'always' as unknown as boolean
  }), [ decimals ]);

  const unitText = typeof suffix === 'string' ? suffix : undefined;


  // ----
  // Handlers
  // ----
  const setRefs = useForkRef(inputRef, ref);

  const handleBeforeInput = (event: React.InputEvent<HTMLInputElement>): void => {
    rest.onBeforeInput?.(event);

    const inserted = event.data;
    const input = event.currentTarget;

    if (!inserted) {
      return;
    }

    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const next = input.value.slice(0, start) + inserted + input.value.slice(end);

    if (!acceptsTyping(next, inserted, rules)) {
      event.preventDefault();
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>): void => {
    rest.onPaste?.(event);
    event.preventDefault();

    const clean = cleanPaste(event.clipboardData.getData('text'), unitText, rules);

    if (clean !== null && !readOnly) {
      insertText(event.currentTarget, clean);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler?: () => void }): void => {
    rest.onKeyDown?.(event);

    const input = event.currentTarget;

    /* Home and End move the caret: Base UI would write the bounds */
    if (event.key === 'Home' || event.key === 'End') {
      event.preventBaseUIHandler?.();
      return;
    }

    /* The numpad's decimal key writes the decimal separator of the language, not its own character */
    if (event.code === 'NumpadDecimal') {
      event.preventDefault();

      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      const next = input.value.slice(0, start) + rules.separators.decimal + input.value.slice(end);

      if (!readOnly && acceptsTyping(next, rules.separators.decimal, rules)) {
        insertText(input, rules.separators.decimal);
      }

      return;
    }

    /*
     * Enter counts as leaving the field: it formats and checks, then the form does what it does.
     * Base UI commits only on blur, so the field blurs and takes the focus back.
     */
    if (event.key === 'Enter') {
      input.blur();
      input.focus();
    }
  };


  // ----
  // Component Render
  // ----
  const isDisabled = disabled || field.disabled;
  const isInvalid = invalid || field.invalid;
  const hasSuffix = isPresent(suffix);

  return (
    <NumberFieldPrimitive.Root
      id={id}
      name={name}
      value={value}
      defaultValue={defaultValue ?? undefined}
      onValueChange={(next) => onValueChange?.(next)}
      min={min}
      max={max}
      step={step}
      smallStep={step}
      largeStep={step * 10}
      format={format}
      locale={locale}
      allowOutOfRange
      allowWheelScrub={false}
      disabled={isDisabled}
      readOnly={readOnly}
      /* The frame is `FieldShell`, sized by the longest value rather than by its row, unless `block` */
      render={<FieldShell size={size} invalid={isInvalid} readOnly={readOnly} disabled={isDisabled} />}
      data-slot={'number-input'}
      data-block={block || undefined}
      data-loading={loading || undefined}
      className={cn(
        'cursor-text',
        !block && cn('min-w-auto', widthClass(max, decimals, locale, typeof unitText === 'string' && unitText.length > 2)),
        baseClasses,
        className
      )}
    >
      <NumberFieldPrimitive.Input
        {...rest}
        ref={setRefs}
        inputMode={decimals > 0 ? 'decimal' : 'numeric'}
        aria-required={field.required || undefined}
        aria-invalid={isInvalid || undefined}
        aria-roledescription={roleDescription}
        data-slot={'number-input-control'}
        data-field-control={''}
        onBeforeInput={handleBeforeInput}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        className={cn('frame-line min-w-0 flex-1 bg-transparent text-right outline-none', TEXT_CONTROL_TEXT)}
      />

      {loading
        ? <Spinner data-slot={'number-input-spinner'} size={'sm'} className={size === 'sm' ? 'size-3.5' : undefined} label={loadingLabel} />
        : hasSuffix && <span data-slot={'number-input-suffix'} className={'shrink-0 text-muted-foreground'}>{suffix}</span>}
    </NumberFieldPrimitive.Root>
  );

});

NumberInputBase.displayName = 'NumberInput';

/** Bound to a form through `binding`: see `bindable` in core */
export const NumberInput = bindable(NumberInputBase, {
  kind: 'number',
  bind: (field: BoundValue<number | null>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? null,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
