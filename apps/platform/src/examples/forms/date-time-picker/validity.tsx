import * as React from 'react';

import { DateTimePicker } from '@proedis/ui/forms/date-time-picker';
import { Field } from '@proedis/ui/forms/field';

import type { DateTimePart, DateTimeValidity } from '@proedis/ui/forms/date-time-picker';
import labels from './labels';


/** The messages are the caller's: one per part, cleared when that part reports `null` */
function messageOf(validity: DateTimeValidity): string | null {
  switch (validity?.code) {
    case 'incomplete':
      return 'Write the date and the time';
    case 'outOfRange':
      return 'Inside the week of the works, from Monday 8:00 to Friday 18:00';
    case 'impossible':
      return 'This day does not exist';
    default:
      return null;
  }
}


/** Limited to a week, to the minute: the days of the calendar, and the times of the first and the last day */
export default function Example(): React.ReactNode {
  const [ startsAt, setStartsAt ] = React.useState<string | null>(null);
  const [ errors, setErrors ] = React.useState<Partial<Record<DateTimePart, string | null>>>({});

  const report = (validity: DateTimeValidity, part: DateTimePart): void => {
    setErrors((current) => ({ ...current, [part]: messageOf(validity) }));
  };

  return (
    <Field label={'Works start at'} error={errors.date ?? errors.time ?? undefined} hint={startsAt ?? 'No instant yet'}>
      <DateTimePicker
        value={startsAt}
        onValueChange={setStartsAt}
        onValidityChange={report}
        min={'2026-12-07T07:00:00.000Z'}
        max={'2026-12-11T17:00:00.000Z'}
        defaultTime={'08:00'}
        step={60}
        locale={'en-GB'}
        labels={labels}
      />
    </Field>
  );
}
