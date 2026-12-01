'use client';

import * as React from 'react';

import { bindable } from '../../core/binding';

import { TimeField } from '../time-input/timeField';
import { EMPTY_TIME_RANGE } from '../time-input/timeText';

import type { BoundValue } from '../../core/binding';

import type { StrictTimeRangePickerProps } from '../time-input/timeField';
import type { TimeRange } from '../time-input/timeText';


/* --------
 * Types Definition
 * -------- */

export type { TimeRangePickerLabels, TimeValidity, StrictTimeRangePickerProps } from '../time-input/timeField';

export type { TimeRange } from '../time-input/timeText';

export type TimeRangePickerProps = StrictTimeRangePickerProps;


/* --------
 * Component Definition
 * -------- */

/**
 * A period of a day in one field, "08:00 – 18:00": the time slot of a service, an opening window. Typed
 * one time after the other without stopping, or picked from two columns of times. A single time is
 * `TimeInput`, with which it shares everything else.
 *
 * ```tsx
 * <Field label={'Time slot'} error={slotError}>
 *   <TimeRangePicker value={slot} onValueChange={setSlot} step={30} labels={slotLabels} onValidityChange={setSlotError} />
 * </Field>
 * ```
 *
 * The value is `{ from, to }`, each `"08:00"` or `null`. The minutes of the start move on to the hours of
 * the end, and a dash jumps there. Both ends are in the same day: an end that is not after the start is
 * reported as `order` on leaving the field, never swapped, and a period with one end only as `open`;
 * `onValidityChange` is told about each end. In the list the start comes first, and picking it moves to
 * the end, where the times up to the start are unavailable. `timeFromTimeSpan` and `timeToTimeSpan` read
 * and write the `"08:00:00"` an API speaks.
 *
 * Needs `@base-ui/react`, an optional peer of this package, for the list.
 *
 * Slots: those of `TimeInput` with the `time-range-picker` prefix, the segments and the columns with
 * `data-end` (`from`, `to`), plus `time-range-picker-range-separator` and `time-range-picker-column-title`.
 */
function TimeRangePickerBase(props: TimeRangePickerProps): React.ReactNode {
  return <TimeField {...props} mode={'range'} />;
}

TimeRangePickerBase.displayName = 'TimeRangePicker';

/** Bound to a form through `binding`: `{ from, to }`, each end `null` when empty */
export const TimeRangePicker = bindable(TimeRangePickerBase, {
  kind: 'date',
  bind: (field: BoundValue<TimeRange>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? EMPTY_TIME_RANGE,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
