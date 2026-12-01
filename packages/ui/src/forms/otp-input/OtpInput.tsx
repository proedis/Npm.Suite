'use client';

import * as React from 'react';

import { OTPField as OTPFieldPrimitive } from '@base-ui/react/otp-field';

import { splitBaseProps } from '../../core/base';
import { bindable } from '../../core/binding';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { useFieldControl } from '../field/fieldContext';
import { FieldShell } from '../field-shell/FieldShell';
import { TEXT_CONTROL_TEXT } from '../text-control/textControl';

import type { BaseProps } from '../../core/base';
import type { BoundValue } from '../../core/binding';
import type { ControlSize } from '../../core/control';
import type { SpacingValue } from '../../core/responsive';


/* --------
 * Types Definition
 * -------- */

export type OtpInputSize = ControlSize;

/** What a box accepts: `digits`, or `alphanumeric` for a recovery code, read in uppercase */
export type OtpInputCharacters = 'digits' | 'alphanumeric';

export interface OtpInputLabels {
  /**
   * The name of a box after the first, which takes the label of the field: "Digit 2 of 6".
   * `position` counts from 1.
   */
  readonly character: (position: number, length: number) => string;
}

export interface StrictOtpInputProps extends BaseProps {
  /**
   * How many characters the code has, one box each. Required: it is the server's, and a default that
   * is wrong would fill the boxes of an SMS autofill short without a word
   */
  length: number;

  /** `digits` opens the numeric keyboard; `alphanumeric` takes letters too, in uppercase. Defaults to `digits` */
  characters?: OtpInputCharacters;

  /**
   * The boxes in groups, with a dash between them: `[3, 3]` reads `123-456`. Their sum is `length`; a
   * group past it is ignored. Without it the boxes run in one row
   */
  groups?: readonly number[];

  /** The code, `''` while empty. Shorter than `length` while it is being typed */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;

  /** Told when the last box is filled, by typing or by a paste, with the whole code */
  onComplete?: (value: string) => void;

  /** Submits the form around it once the code is complete. Defaults to `false` */
  autoSubmit?: boolean;

  /** Dots instead of the characters, for a code read over someone's shoulder. Defaults to `false` */
  mask?: boolean;

  /** `lg` for a sign-in page. Defaults to `md` */
  size?: OtpInputSize;

  readOnly?: boolean;
  disabled?: boolean;
  invalid?: boolean;

  /** The name the code is submitted under */
  name?: string;

  /** The id of the first box; the others are `<id>-2`, `<id>-3`… */
  id?: string;

  /** Defaults to `one-time-code`, which is what lets a phone offer the code of an SMS */
  autoComplete?: string;

  /** Told when the focus leaves the whole code, not when it moves from a box to the next */
  onBlur?: (event: React.FocusEvent<HTMLDivElement>) => void;

  labels: OtpInputLabels;

  /** The first box, the element a form focuses on an error */
  ref?: React.Ref<HTMLInputElement>;

  /** Classes for the row of the boxes, last so they win */
  className?: string;
}

export type OtpInputProps = StrictOtpInputProps & Omit<
  React.ComponentProps<'div'>,
  keyof StrictOtpInputProps | 'children' | 'defaultChecked' | 'color'
>;


/* --------
 * Constants Definition
 * -------- */

/** The room between two boxes, and around the dash of a group */
const BOX_GAP: Readonly<Record<OtpInputSize, SpacingValue>> = {
  sm: 1,
  md: 1.5,
  lg: 2
};

/** The character is the content of the box: larger than the text of a field, and as large as its box allows */
const CHARACTER_SIZE: Readonly<Record<OtpInputSize, string>> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg'
};

const UPPERCASE = (value: string): string => value.toUpperCase();


/* --------
 * Helpers
 * -------- */

/** The indexes a dash comes before: the end of every group but the last, inside the code */
function groupEnds(groups: readonly number[] | undefined, length: number): ReadonlySet<number> {
  const ends = new Set<number>();
  let at = 0;

  for (const group of groups ?? []) {
    at += Math.max(0, Math.round(group));

    if (at > 0 && at < length) {
      ends.add(at);
    }
  }

  return ends;
}


/* --------
 * Component Definition
 * -------- */

function OtpInputBase(props: OtpInputProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    autoSubmit = false,
    characters = 'digits',
    className,
    disabled = false,
    groups,
    invalid = false,
    labels,
    length,
    mask = false,
    onBlur,
    onComplete,
    readOnly = false,
    ref,
    size = 'md',
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();


  // ----
  // Memoized Data
  // ----
  const isDisabled = disabled || field.disabled;
  const isInvalid = invalid || field.invalid;
  const isAlphanumeric = characters === 'alphanumeric';
  const ends = groupEnds(groups, length);
  const boxes = Array.from({ length: Math.max(0, Math.round(length)) }, (_, index) => index);


  // ----
  // Handlers
  // ----
  /* Moving from a box to the next is not leaving the code: a form validating on blur waits for the end */
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>): void => {
    const next = event.relatedTarget;

    if (next instanceof Node && event.currentTarget.contains(next)) {
      return;
    }

    onBlur?.(event);
  };


  // ----
  // Component Render
  // ----
  return (
    <OTPFieldPrimitive.Root
      {...rest}
      length={length}
      validationType={isAlphanumeric ? 'alphanumeric' : 'numeric'}
      normalizeValue={isAlphanumeric ? UPPERCASE : undefined}
      mask={mask}
      autoSubmit={autoSubmit}
      readOnly={readOnly}
      disabled={isDisabled}
      onValueComplete={onComplete}
      onBlur={handleBlur}
      data-slot={'otp-input'}
      data-size={size}
      data-characters={characters}
      data-invalid={isInvalid || undefined}
      render={<Stack direction={'horizontal'} align={'center'} gap={BOX_GAP[size]} />}
      className={cn('w-auto justify-self-start', baseClasses, className)}
    >
      {boxes.map((index) => (
        <React.Fragment key={index}>
          {ends.has(index) && (
            <span aria-hidden data-slot={'otp-input-separator'} className={'h-px w-2 shrink-0 bg-muted-foreground'} />
          )}

          {/* Each box is the frame of every control, so its border, its states and its focus are theirs */}
          <FieldShell
            data-slot={'otp-input-box'}
            size={size}
            invalid={isInvalid}
            readOnly={readOnly}
            disabled={isDisabled}
            className={'aspect-square w-auto shrink-0 justify-center px-0'}
          >
            <OTPFieldPrimitive.Input
              ref={index === 0 ? ref : undefined}
              data-slot={'otp-input-character'}
              data-field-control={''}
              aria-label={index === 0 ? undefined : labels.character(index + 1, length)}
              aria-required={field.required || undefined}
              aria-invalid={isInvalid || undefined}
              autoCapitalize={isAlphanumeric ? 'characters' : undefined}
              className={cn(
                'frame-line w-full min-w-0 bg-transparent text-center font-medium outline-none',
                TEXT_CONTROL_TEXT,
                CHARACTER_SIZE[size]
              )}
            />
          </FieldShell>
        </React.Fragment>
      ))}
    </OTPFieldPrimitive.Root>
  );

}

OtpInputBase.displayName = 'OtpInput';


/**
 * A one-time code in boxes, one character each: the code of a sign-in, of a second factor, of a
 * recovery.
 *
 * ```tsx
 * <Field label={'Code'} error={codeError}>
 *   <OtpInput length={6} value={code} onValueChange={setCode} onComplete={verify} labels={otpLabels} />
 * </Field>
 * ```
 *
 * The value is a string, `''` while empty. A character typed moves to the next box, Backspace empties
 * the box and goes back, the arrows move between boxes; a paste fills them all from the box it lands
 * in, and whatever is not a character of the code (a space, a dash) is dropped. `autoComplete` is
 * `one-time-code`, so a phone offers the code of an SMS and fills every box in one tap.
 *
 * The first box takes the label of the `Field`, the others the name `labels.character` gives them.
 * `onComplete` runs when the last box is filled, `autoSubmit` submits the form around it.
 *
 * Needs `@base-ui/react`, an optional peer of this package.
 *
 * Slots: `otp-input` (the row, with `data-size`, `data-characters`, `data-complete`, `data-invalid`),
 * `otp-input-box` (the frame of a box, with the states of `FieldShell`), `otp-input-character`,
 * `otp-input-separator`.
 */
export const OtpInput = bindable(OtpInputBase, {
  kind: 'text',
  bind: (field: BoundValue<string>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? '',
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
