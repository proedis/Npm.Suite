import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { TimeRangePicker } from '@proedis/ui/forms/time-range-picker';

import type { TimeRange, TimeValidity } from '@proedis/ui/forms/time-range-picker';

import labels from './labels';


const MESSAGES: Record<NonNullable<TimeValidity>['code'], string> = {
  order     : 'The end comes after the start, in the same day',
  open      : 'Write both times',
  outOfRange: 'Out of the opening hours'
};


/** The time slot of a service: typed in one go, or the start then the end from the list */
export default function Example(): React.ReactNode {
  const [ slot, setSlot ] = React.useState<TimeRange>({ from: '08:00', to: '12:00' });
  const [ errors, setErrors ] = React.useState<Partial<Record<'from' | 'to', TimeValidity>>>({});

  const error = errors.from ?? errors.to;

  return (
    <Field label={'Time slot'} hint={`${slot.from ?? '–'} → ${slot.to ?? '–'}`} error={error ? MESSAGES[error.code] : undefined}>
      <TimeRangePicker
        value={slot}
        onValueChange={setSlot}
        step={30}
        labels={labels}
        onValidityChange={(validity, end) => setErrors((current) => ({ ...current, [end]: validity }))}
      />
    </Field>
  );
}
