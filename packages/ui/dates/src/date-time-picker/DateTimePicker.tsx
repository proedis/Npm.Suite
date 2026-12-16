'use client';

import * as React from 'react';

import { splitBaseProps } from '@proedis/ui/core';
import { bindable } from '@proedis/ui/core';
import { cn } from '@proedis/ui/core';

import { Stack } from '@proedis/ui/layout';

import { useFieldControl } from '@proedis/ui/forms/field';
import type { BoundValue } from '@proedis/ui/core';
import { DatePicker } from '../date-picker/DatePicker';
import { TimeInput } from '../time-input/TimeInput';

import { instantOf, partsOfInstant, sameInstant } from './dateTimeText';


import type { DatePickerLabels, DateValidity } from '../date-picker/DatePicker';
import type { TimeInputLabels, TimeValidity } from '../time-input/TimeInput';

import type { CommonDateTimeFieldProps } from './dateTimeCommon';
import type { DateTimeParts } from './dateTimeText';


/* --------
 * Types Definition
 * -------- */

export interface DateTimePickerLabels {
  /** The texts of the date, as a DatePicker takes them */
  readonly date: DatePickerLabels;

  /** The texts of the time, as a TimeInput takes them */
  readonly time: TimeInputLabels;
}

/** The part of an instant a report is about */
export type DateTimePart = 'date' | 'time';

/**
 * Why an instant was not taken, for the caller to write the message, `null` once it is fine. What the
 * date and the time report on their own, plus `incomplete` when one of the two is missing
 */
export type DateTimeValidity =
  | DateValidity
  | TimeValidity
  | { readonly code: 'incomplete'; readonly missing: DateTimePart };

export interface StrictDateTimePickerProps extends CommonDateTimeFieldProps {
  /** An instant in UTC, `"2026-12-01T07:30:00.000Z"`, shown in the time zone of the browser; `null` for empty */
  value?: string | null;
  defaultValue?: string | null;

  /** Told the instant in UTC once the date and the time are both there, `null` once either is emptied */
  onValueChange?: (value: string | null) => void;

  /** Told what was wrong, and with which part: by the part on leaving it, by the field on leaving it whole */
  onValidityChange?: (validity: DateTimeValidity, part: DateTimePart) => void;

  labels: DateTimePickerLabels;

  /** The text of the date, the element a form focuses on an error */
  ref?: React.Ref<HTMLInputElement>;
}

export type DateTimePickerProps = StrictDateTimePickerProps & Omit<
  React.ComponentProps<'div'>,
  keyof StrictDateTimePickerProps | 'children' | 'defaultChecked' | 'color'
>;


/* --------
 * Constants Definition
 * -------- */

const DEFAULT_TIME = '00:00';

/** Where the focus goes inside the field without leaving it: the calendar and the list, in their portals */
const OWN_PANELS = '[data-slot=date-picker-panel], [data-slot=time-input-panel]';


/* --------
 * Component Definition
 * -------- */

function DateTimePickerBase(props: DateTimePickerProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    block = false,
    className,
    defaultTime = DEFAULT_TIME,
    defaultValue = null,
    disabled = false,
    invalid = false,
    labels,
    locale,
    max,
    min,
    name,
    onBlur,
    onValidityChange,
    onValueChange,
    readOnly = false,
    ref,
    required = false,
    size = 'md',
    step,
    value: valueProp,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();

  const isControlled = valueProp !== undefined;

  /* The two parts as the person left them: half an instant has no value, and must not be lost for it */
  const [ draft, setDraft ] = React.useState<DateTimeParts>(() => partsOfInstant(isControlled ? valueProp : defaultValue));
  const [ seen, setSeen ] = React.useState<string | null | undefined>(valueProp);

  /* A value changed from outside replaces the parts; the one this field wrote last does not */
  if (isControlled && valueProp !== seen) {
    setSeen(valueProp);

    if (!sameInstant(instantOf(draft), valueProp)) {
      setDraft(partsOfInstant(valueProp));
    }
  }


  // ----
  // Derived Data
  // ----
  const current = instantOf(draft);
  const lower = partsOfInstant(min);
  const upper = partsOfInstant(max);
  const lowerTime = draft.date !== null && draft.date === lower.date ? lower.time ?? undefined : undefined;
  const upperTime = draft.date !== null && draft.date === upper.date ? upper.time ?? undefined : undefined;


  // ----
  // Handlers
  // ----
  const update = (next: DateTimeParts): void => {
    const nextValue = instantOf(next);

    setDraft(next);

    if (!sameInstant(nextValue, current)) {
      setSeen(nextValue);
      onValueChange?.(nextValue);
    }
  };

  /* A date picked while the time is empty takes the default time: the instant is whole at once */
  const handleDate = (date: string | null): void => {
    update({ date, time: date !== null && draft.time === null ? defaultTime : draft.time });
  };

  const handleTime = (time: string | null): void => {
    update({ date: draft.date, time });
  };

  /* Leaving the whole field, not moving from the date to the time or into a calendar */
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>): void => {
    const next = event.relatedTarget;

    if (next instanceof Element && (event.currentTarget.contains(next) || next.closest(OWN_PANELS) !== null)) {
      return;
    }

    if (draft.date !== null && draft.time === null) {
      onValidityChange?.({ code: 'incomplete', missing: 'time' }, 'time');
    }
    else if (draft.date === null && draft.time !== null) {
      onValidityChange?.({ code: 'incomplete', missing: 'date' }, 'date');
    }

    onBlur?.();
  };


  // ----
  // Component Render
  // ----
  return (
    <Stack
      role={'group'}
      aria-labelledby={field.labelId}
      {...rest}
      data-slot={'date-time-picker'}
      data-size={size}
      data-block={block || undefined}
      data-invalid={invalid || field.invalid || undefined}
      direction={'horizontal'}
      wrap
      align={'center'}
      gap={2}
      className={cn(!block && 'w-auto justify-self-start', baseClasses, className)}
      onBlur={handleBlur}
    >
      <DatePicker
        ref={ref}
        block={block}
        className={block ? 'grow' : undefined}
        value={draft.date}
        onValueChange={handleDate}
        onValidityChange={(validity) => onValidityChange?.(validity, 'date')}
        min={lower.date ?? undefined}
        max={upper.date ?? undefined}
        locale={locale}
        size={size}
        required={required}
        readOnly={readOnly}
        disabled={disabled}
        invalid={invalid}
        labels={labels.date}
      />

      <TimeInput
        value={draft.time}
        onValueChange={handleTime}
        onValidityChange={(validity) => onValidityChange?.(validity, 'time')}
        min={lowerTime}
        max={upperTime}
        step={step}
        size={size}
        required={required}
        readOnly={readOnly}
        disabled={disabled}
        invalid={invalid}
        labels={labels.time}
      />

      {name !== undefined && <input type={'hidden'} name={name} value={current ?? ''} disabled={disabled} />}
    </Stack>
  );

}

DateTimePickerBase.displayName = 'DateTimePicker';


/**
 * An instant, a date and a time side by side: the start of a shift, the moment of a pickup. A period
 * is `DateTimeRangePicker`.
 *
 * ```tsx
 * <Field label={'Pickup at'} error={pickupError}>
 *   <DateTimePicker value={dto.pickupAt} onValueChange={setPickupAt} locale={'it'} labels={dateTimeLabels} />
 * </Field>
 * ```
 *
 * The value is the instant an API sends and reads, in UTC, `"2026-12-01T07:30:00.000Z"`; the date and
 * the time on screen are those of the browser's time zone, 08:30 in Rome in winter. No conversion to
 * remember at the edge: an instant without its zone is the bug that sends the wrong hour without an
 * error. The value is `null` while either part is empty; a date picked alone takes `defaultTime`, so
 * the instant is whole at once. A time without its date stays `null`, and is reported `incomplete` on
 * leaving the field, as an emptied time is.
 *
 * The date is a `DatePicker` and the time a `TimeInput`, each with its own frame, calendar and list,
 * side by side and wrapping when the row is too narrow. `min` and `max` are instants: they limit the
 * days of the calendar, and the times of the first and the last day.
 *
 * Needs `dayjs` and `@base-ui/react`, optional peers of this package.
 *
 * Slots: `date-time-picker` (the row, with `data-size`, `data-invalid`), then the slots of `date-picker`
 * and `time-input` inside it.
 */
export const DateTimePicker = bindable(DateTimePickerBase, {
  kind: 'date',
  bind: (field: BoundValue<string | null>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? null,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
