'use client';

import * as React from 'react';

import { Input } from '@base-ui/react/input';

import { optionalContextBuilder } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { bindable } from '../../core/binding';
import { cn } from '../../core/cn';

import { useFieldControl } from '../field/fieldContext';
import { FieldShell } from '../field-shell/FieldShell';
import { TEXT_CONTROL_TEXT } from '../text-control/textControl';

import type { BaseProps } from '../../core/base';
import type { BoundValue } from '../../core/binding';

import type { TextControlSize } from '../text-control/textControl';


/* --------
 * Types Definition
 * -------- */

export type InputGroupSize = TextControlSize;

/** The value of the group: one text per part, under the `name` of its input. A part never typed is missing */
export type InputGroupValue = Readonly<Record<string, string>>;

export interface StrictInputGroupProps extends BaseProps {
  /** The value, one key per part: `{ number: '29', suffix: 'A' }`. `{}` while empty */
  value?: InputGroupValue;
  defaultValue?: InputGroupValue;

  /** Told with the whole value, the part typed in included */
  onValueChange?: (value: InputGroupValue) => void;

  /** The three heights every control shares. Defaults to `md` */
  size?: InputGroupSize;

  /** The error state. Inside a `Field` with an `error` it is on already */
  invalid?: boolean;

  readOnly?: boolean;

  /** Inside a disabled `Field` it is on already */
  disabled?: boolean;

  /** Told when the focus leaves the whole group, not when it moves from a part to the next */
  onBlur?: (event: React.FocusEvent<HTMLDivElement>) => void;

  /** The first input, the element a form focuses on an error */
  ref?: React.Ref<HTMLInputElement>;

  /** The parts: `InputGroup.Input` and `InputGroup.Separator`, as direct children */
  children: React.ReactNode;

  /** Classes for the frame, last so they win */
  className?: string;
}

export type InputGroupProps = StrictInputGroupProps & Omit<
  React.ComponentProps<'div'>,
  keyof StrictInputGroupProps | 'defaultChecked' | 'color'
>;

export interface StrictInputGroupInputProps extends BaseProps {
  /** The key of this part in the value of the group */
  name: string;

  /**
   * The name of this part, for a screen reader. The first part takes the label of the `Field` around
   * it when there is one, and uses this one only outside a field
   */
  label: string;

  /**
   * The type of the input, `text` by default. For digits prefer `inputMode={'numeric'}` to `type="number"`:
   * a number input has no caret a script can read or place, so the arrows and the separator do not move
   * from it to the next part (Backspace on an empty part still does)
   */
  type?: React.HTMLInputTypeAttribute;

  /** This part alone. The group's `disabled` reaches every part: a part is disabled when either says so */
  disabled?: boolean;

  /** This part alone. The group's `readOnly` reaches every part: a part is read only when either says so */
  readOnly?: boolean;

  /** Classes for the input, last so they win: `w-12 flex-none` for a short part */
  className?: string;
}

export type InputGroupInputProps = StrictInputGroupInputProps & Omit<
  React.ComponentProps<'input'>,
  keyof StrictInputGroupInputProps | 'value' | 'defaultValue' | 'size' | 'children' | 'ref'
>;

export interface StrictInputGroupSeparatorProps extends BaseProps {
  /** What stands between two parts: `/`, `-`, `:`. Typing it in the part before moves to the next */
  children: React.ReactNode;

  className?: string;
}

export type InputGroupSeparatorProps = StrictInputGroupSeparatorProps & Omit<
  React.ComponentProps<'span'>,
  keyof StrictInputGroupSeparatorProps
>;

interface InputGroupState {
  readonly value: InputGroupValue;
  readonly setPart: (name: string, text: string) => void;
  readonly firstName: string | undefined;
  readonly invalid: boolean;
  readonly readOnly: boolean;
  readonly disabled: boolean;
}


/* --------
 * Constants Definition
 * -------- */

const EMPTY: InputGroupValue = {};

const INPUT = '[data-slot=input-group-input]';
const SEPARATOR = 'input-group-separator';

/** The types of input with a caret: on the others (`number`, `email`…) `setSelectionRange` throws */
const WITH_CARET = new Set([ 'text', 'search', 'url', 'tel', 'password' ]);


/* --------
 * Context Definition
 * -------- */

const [ InputGroupContext, useInputGroupContext ] = optionalContextBuilder<InputGroupState | null>('InputGroup', null);

/** The ref of the group, for its first part: apart from the state, so the state is never read as a ref */
const [ InputGroupRefContext, useInputGroupRefContext ] = optionalContextBuilder<React.Ref<HTMLInputElement> | undefined>(
  'InputGroupRef',
  undefined
);


/* --------
 * Helpers
 * -------- */

/** The text of the separator right after an input, when there is one before the next input */
function separatorAfter(input: HTMLInputElement): string | undefined {
  for (let node = input.nextElementSibling; node; node = node.nextElementSibling) {
    if (node.matches(INPUT)) {
      return undefined;
    }

    if (node.getAttribute('data-slot') === SEPARATOR) {
      return node.textContent?.trim();
    }
  }

  return undefined;
}

/** Moves the focus to a part, with the caret at its start or its end when the part has one */
function focusPart(input: HTMLInputElement | undefined, at: 'start' | 'end'): boolean {
  if (!input) {
    return false;
  }

  input.focus();

  if (WITH_CARET.has(input.type)) {
    const position = at === 'start' ? 0 : input.value.length;

    input.setSelectionRange(position, position);
  }

  return true;
}


/* --------
 * Parts
 * -------- */

/**
 * One part of the group, a text input without a frame of its own: the frame is the group's.
 *
 * Its value is `value[name]` of the group, `''` while missing. Equal parts share the row; a short one
 * says so in `className` (`w-12 flex-none`). Its own `onChange` and `onKeyDown` run before the group's;
 * its `disabled` and `readOnly` add to the group's and never take them away.
 */
function InputGroupInput(props: InputGroupInputProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { className, disabled = false, label, name, onChange, onKeyDown, readOnly = false, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const group = useInputGroupContext();
  const firstRef = useInputGroupRefContext();
  const field = useFieldControl();

  if (!group) {
    throw new Error('InputGroup.Input must be rendered inside an InputGroup');
  }


  // ----
  // Memoized Data
  // ----
  const isFirst = name === group.firstName;


  // ----
  // Handlers
  // ----
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    onChange?.(event);
    group.setPart(name, event.currentTarget.value);
  };

  /*
   * The keyboard of a value in parts: the separator typed at the end goes to the next part, the arrows
   * at the edges and a Backspace on an empty part move between them. Tab keeps working as always
   */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    onKeyDown?.(event);

    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || (event.shiftKey && event.key.length > 1)) {
      return;
    }

    const input = event.currentTarget;
    const root = input.closest('[data-slot=input-group]');
    const inputs = root ? Array.from(root.querySelectorAll<HTMLInputElement>(INPUT)) : [];
    const index = inputs.indexOf(input);
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const collapsed = start !== null && start === end;
    const atStart = collapsed && start === 0;
    const atEnd = collapsed && start === input.value.length;

    const moved = (
      (event.key === 'ArrowRight' && atEnd && focusPart(inputs[index + 1], 'start'))
      || (event.key === 'ArrowLeft' && atStart && index > 0 && focusPart(inputs[index - 1], 'end'))
      || (event.key === 'Backspace' && input.value === '' && index > 0 && focusPart(inputs[index - 1], 'end'))
      || (event.key.length === 1 && atEnd && event.key === separatorAfter(input) && focusPart(inputs[index + 1], 'start'))
    );

    if (moved) {
      event.preventDefault();
    }
  };


  // ----
  // Component Render
  // ----
  const shared = {
    ...rest,
    name,
    value               : group.value[name] ?? '',
    onChange            : handleChange,
    onKeyDown           : handleKeyDown,
    disabled            : group.disabled || disabled,
    readOnly            : group.readOnly || readOnly,
    'aria-invalid'      : group.invalid || undefined,
    'data-slot'         : 'input-group-input',
    'data-name'         : name,
    'data-field-control': '',
    className           : cn('frame-line min-w-0 flex-1 bg-transparent outline-none', TEXT_CONTROL_TEXT, baseClasses, className)
  };

  /*
   * The first part is Base UI's `Input`, the one the label, the description and the message of the
   * field are tied to. The others are plain inputs named by their `label`: a second control of the
   * field would take the id of the label away from the first
   */
  if (isFirst) {
    return (
      <Input
        {...shared}
        ref={firstRef}
        aria-label={field.labelId === undefined ? label : undefined}
        aria-required={field.required || undefined}
      />
    );
  }

  return <input {...shared} aria-label={label} />;

}

InputGroupInput.displayName = 'InputGroup.Input';


/**
 * What stands between two parts, drawn and not read: the label of each part already says what it is.
 * Its text is the caller's, since no visible string ships in this package.
 */
function InputGroupSeparator(props: InputGroupSeparatorProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { children, className, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Component Render
  // ----
  return (
    <span
      {...rest}
      aria-hidden
      data-slot={SEPARATOR}
      className={cn('shrink-0 text-muted-foreground select-none', baseClasses, className)}
    >
      {children}
    </span>
  );

}

InputGroupSeparator.displayName = 'InputGroup.Separator';


/* --------
 * Component Definition
 * -------- */

/** The name of the first `InputGroup.Input` among the children: the part the label of the field names */
function firstInputName(children: React.ReactNode): string | undefined {
  for (const child of React.Children.toArray(children)) {
    if (React.isValidElement<InputGroupInputProps>(child) && child.type === InputGroupInput) {
      return child.props.name;
    }
  }

  return undefined;
}

function InputGroupBase(props: InputGroupProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    defaultValue,
    disabled = false,
    invalid = false,
    onBlur,
    onValueChange,
    readOnly = false,
    ref,
    size = 'md',
    value,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();


  // ----
  // Internal State
  // ----
  const [ ownValue, setOwnValue ] = React.useState<InputGroupValue>(defaultValue ?? EMPTY);


  // ----
  // Memoized Data
  // ----
  const current = value ?? ownValue;
  const isDisabled = disabled || field.disabled;
  const isInvalid = invalid || field.invalid;
  const firstName = firstInputName(children);


  // ----
  // Handlers
  // ----
  const setPart = (name: string, text: string): void => {
    const next = { ...current, [name]: text };

    setOwnValue(next);
    onValueChange?.(next);
  };

  /* Moving from a part to the next is not leaving the group: a form validating on blur waits for the end */
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>): void => {
    const next = event.relatedTarget;

    if (next instanceof Node && event.currentTarget.contains(next)) {
      return;
    }

    onBlur?.(event);
  };

  const state: InputGroupState = {
    value   : current,
    setPart,
    firstName,
    invalid : isInvalid,
    readOnly,
    disabled: isDisabled
  };


  // ----
  // Component Render
  // ----
  return (
    <InputGroupContext.Provider value={state}>
      <InputGroupRefContext.Provider value={ref}>
        <FieldShell
          {...rest}
          data-slot={'input-group'}
          size={size}
          invalid={isInvalid}
          readOnly={readOnly}
          disabled={isDisabled}
          onBlur={handleBlur}
          className={cn('cursor-text', baseClasses, className)}
        >
          {children}
        </FieldShell>
      </InputGroupRefContext.Provider>
    </InputGroupContext.Provider>
  );

}

InputGroupBase.displayName = 'InputGroup';


/**
 * One value in parts inside one frame: a street number and its suffix, a prefix and a number, a
 * code in blocks.
 *
 * ```tsx
 * <Field label={'Street number'}>
 *   <InputGroup value={streetNumber} onValueChange={setStreetNumber}>
 *     <InputGroup.Input name={'number'} label={'Number'} />
 *     <InputGroup.Separator>/</InputGroup.Separator>
 *     <InputGroup.Input name={'suffix'} label={'Suffix'} className={'w-12 flex-none'} />
 *   </InputGroup>
 * </Field>
 * ```
 *
 * The value is an object, one text per part under its `name`: `{ number: '29', suffix: 'A' }`, `{}`
 * while empty, a part never typed missing. The frame is `FieldShell`, so it lights from any part, and
 * a press on it outside the parts lands in the first.
 *
 * The first part takes the label of the `Field`, its description and its message, and is the element
 * a form focuses on an error; the others are named by their `label`. Every part is `aria-invalid` with
 * the field. The separator typed at the end of a part moves to the next, the arrows at the edges and a
 * Backspace on an empty part move between them. `onBlur` runs once, when the focus leaves the group.
 *
 * Bound as `text`, with `{}` as the empty value.
 *
 * Needs `@base-ui/react`, an optional peer of this package.
 *
 * Slots: `input-group` (the frame, with `data-size`, `data-invalid`, `data-status`, `data-readonly`,
 * `data-disabled`), `input-group-input` (with `data-name`), `input-group-separator`.
 */
export const InputGroup = bindable(Object.assign(InputGroupBase, { Input: InputGroupInput, Separator: InputGroupSeparator }), {
  kind: 'text',
  bind: (field: BoundValue<InputGroupValue>) => ({
    ref          : field.ref,
    value        : field.value ?? EMPTY,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
