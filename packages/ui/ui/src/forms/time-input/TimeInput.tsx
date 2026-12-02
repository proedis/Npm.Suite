'use client';

import * as React from 'react';

import { bindable } from '../../core/binding';

import { TimeField } from './timeField';

import type { BoundValue } from '../../core/binding';

import type { StrictTimeInputProps } from './timeField';


/* --------
 * Types Definition
 * -------- */

export type { TimeInputLabels, TimeValidity, StrictTimeInputProps } from './timeField';

export type TimeInputProps = StrictTimeInputProps;


/* --------
 * Component Definition
 * -------- */

/**
 * A time of day, typed in two segments or picked from a list: an opening time, the hour of a reminder.
 * A period of a day is `TimeRangePicker`.
 *
 * ```tsx
 * <Field label={'Opens at'} error={openingError}>
 *   <TimeInput value={opensAt} onValueChange={setOpensAt} step={30} labels={timeLabels} onValidityChange={setOpeningError} />
 * </Field>
 * ```
 *
 * The value is a string, `"08:30"`, 24 hours, or `null`; `timeFromTimeSpan` and `timeToTimeSpan` read and
 * write the `"08:30:00"` an API speaks. Each segment is a spinbutton: two digits, or one that cannot start
 * two, move to the next; ↑↓ change the hours by one and the minutes to the next multiple of `step`,
 * without carrying into the hours; a colon, a dot or a space move on by hand; Backspace empties a segment.
 * Pasting `8:30`, `0830` or a TimeSpan fills both. The clock opens the times every `step` minutes inside
 * `min` and `max`, Alt ↓ opens it from the keyboard. A time out of the limits is kept and reported on
 * leaving the field, through `onValidityChange`.
 *
 * Needs `@base-ui/react`, an optional peer of this package, for the list.
 *
 * Slots: `time-input` (the frame, with `data-size` and the states), `time-input-segments`,
 * `time-input-segment` (with `data-unit`, `data-empty`), `time-input-separator`, `time-input-actions`,
 * `time-input-clear`, `time-input-list-button`, `time-input-panel`, `time-input-column`, `time-input-list`,
 * `time-input-option` (with `data-time`).
 */
function TimeInputBase(props: TimeInputProps): React.ReactNode {
  return <TimeField {...props} mode={'time'} />;
}

TimeInputBase.displayName = 'TimeInput';

/** Bound to a form through `binding`: a `"08:30"` string, `null` when empty, so a plain `z.string()` is required */
export const TimeInput = bindable(TimeInputBase, {
  kind: 'date',
  bind: (field: BoundValue<string | null>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? null,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
