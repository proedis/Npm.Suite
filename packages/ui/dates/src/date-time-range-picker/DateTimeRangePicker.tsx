'use client';

import * as React from 'react';

import { splitBaseProps } from '@proedis/ui/core';
import { bindable } from '@proedis/ui/core';
import { cn } from '@proedis/ui/core';

import { Stack } from '@proedis/ui/layout';

import { useFieldControl } from '@proedis/ui/forms/field';
import type { BoundValue } from '@proedis/ui/core';
import { DateTimePicker } from '../date-time-picker/DateTimePicker';
import { EMPTY_DATE_TIME_RANGE } from '../date-time-picker/dateTimeText';


import type { CommonDateTimeFieldProps } from '../date-time-picker/dateTimeCommon';
import type { DateTimePart, DateTimePickerLabels, DateTimeValidity } from '../date-time-picker/DateTimePicker';
import type { DateTimeRange } from '../date-time-picker/dateTimeText';


/* --------
 * Types Definition
 * -------- */

export interface DateTimeRangePickerLabels extends DateTimePickerLabels {
  /** The names of the two ends, read as the focus enters them: "Start", "End" */
  readonly start: string;
  readonly end: string;
}

export interface StrictDateTimeRangePickerProps extends CommonDateTimeFieldProps {
  /** Two instants in UTC, each `null` while empty */
  value?: DateTimeRange;
  defaultValue?: DateTimeRange;
  onValueChange?: (value: DateTimeRange) => void;

  /**
   * Told what was wrong, with which end and which part. `order` on leaving the field when the end comes
   * before the start
   */
  onValidityChange?: (validity: DateTimeValidity, field: 'from' | 'to', part: DateTimePart) => void;

  labels: DateTimeRangePickerLabels;

  /** The text of the date of the start, the element a form focuses on an error */
  ref?: React.Ref<HTMLInputElement>;
}

export type DateTimeRangePickerProps = StrictDateTimeRangePickerProps & Omit<
  React.ComponentProps<'div'>,
  keyof StrictDateTimeRangePickerProps | 'children' | 'defaultChecked' | 'color'
>;


/* --------
 * Constants Definition
 * -------- */

/** Where the focus goes inside the field without leaving it: the calendars and the lists, in their portals */
const OWN_PANELS = '[data-slot=date-picker-panel], [data-slot=time-input-panel]';


/* --------
 * Component Definition
 * -------- */

function DateTimeRangePickerBase(props: DateTimeRangePickerProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    block = false,
    className,
    defaultTime,
    defaultValue = EMPTY_DATE_TIME_RANGE,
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

  const [ ownValue, setOwnValue ] = React.useState<DateTimeRange>(defaultValue);
  const value = valueProp ?? ownValue;


  // ----
  // Handlers
  // ----
  const change = (next: DateTimeRange): void => {
    setOwnValue(next);
    onValueChange?.(next);
  };

  /* Leaving the whole period: the order of two whole ends is the field's to judge */
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>): void => {
    const next = event.relatedTarget;

    if (next instanceof Element && (event.currentTarget.contains(next) || next.closest(OWN_PANELS) !== null)) {
      return;
    }

    if (value.from !== null && value.to !== null && new Date(value.to).getTime() < new Date(value.from).getTime()) {
      onValidityChange?.({ code: 'order' }, 'to', 'date');
    }

    onBlur?.();
  };


  // ----
  // Component Render
  // ----
  const shared = { defaultTime, locale, step, size, required, readOnly, disabled, invalid, labels };

  return (
    <Stack
      role={'group'}
      aria-labelledby={field.labelId}
      {...rest}
      data-slot={'date-time-range-picker'}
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
      <DateTimePicker
        {...shared}
        ref={ref}
        aria-label={labels.start}
        aria-labelledby={undefined}
        data-range-end={'from'}
        block={block}
        className={block ? 'grow' : undefined}
        value={value.from}
        onValueChange={(from) => change({ from, to: value.to })}
        onValidityChange={(validity, part) => onValidityChange?.(validity, 'from', part)}
        min={min}
        max={max}
      />

      {/* The dash goes with the end, so a row too narrow for the period wraps before it and reads "- end" */}
      <Stack data-slot={'date-time-range-picker-end'} direction={'horizontal'} align={'center'} gap={2} className={block ? 'grow' : undefined}>
        <span aria-hidden data-slot={'date-time-range-picker-separator'} className={'h-px w-2 shrink-0 bg-muted-foreground'} />

        {/* The end starts where the start is: its calendar and its first day know it */}
        <DateTimePicker
          {...shared}
          aria-label={labels.end}
          aria-labelledby={undefined}
          data-range-end={'to'}
          block={block}
          className={block ? 'grow' : undefined}
          value={value.to}
          onValueChange={(to) => change({ from: value.from, to })}
          onValidityChange={(validity, part) => onValidityChange?.(validity, 'to', part)}
          min={value.from ?? min}
          max={max}
        />
      </Stack>

      {name !== undefined && (
        <React.Fragment>
          <input type={'hidden'} name={`${name}.from`} value={value.from ?? ''} disabled={disabled} />
          <input type={'hidden'} name={`${name}.to`} value={value.to ?? ''} disabled={disabled} />
        </React.Fragment>
      )}
    </Stack>
  );

}

DateTimeRangePickerBase.displayName = 'DateTimeRangePicker';


/**
 * A period between two instants, each a date and a time: an outage, a booking, the opening of a site
 * over several days. A period of one day is `TimeRangePicker`.
 *
 * ```tsx
 * <Field label={'Closed'} error={closedError}>
 *   <DateTimeRangePicker value={closed} onValueChange={setClosed} locale={'it'} labels={rangeLabels} />
 * </Field>
 * ```
 *
 * The value is `{ from, to }`, two instants in UTC as an API sends them, each `null` while empty. Each
 * end is a `DateTimePicker`, named by `labels.start` and `labels.end`; the calendar of the end starts at
 * the start. An end before the start is reported `order` on leaving the field, through
 * `onValidityChange`, with the end and the part it is about.
 *
 * Needs `dayjs` and `@base-ui/react`, optional peers of this package.
 *
 * Slots: `date-time-range-picker` (the row, with `data-size`, `data-invalid`), two `date-time-picker`
 * (with `data-range-end`), `date-time-range-picker-end` (the dash and the end, which wrap together),
 * `date-time-range-picker-separator`.
 */
export const DateTimeRangePicker = bindable(DateTimeRangePickerBase, {
  kind: 'date',
  bind: (field: BoundValue<DateTimeRange>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? EMPTY_DATE_TIME_RANGE,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
