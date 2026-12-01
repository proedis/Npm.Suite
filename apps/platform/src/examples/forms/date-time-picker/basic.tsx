import * as React from 'react';

import { DateTimePicker } from '@proedis/ui/forms/date-time-picker';
import { Field } from '@proedis/ui/forms/field';

import labels from './labels';


/** An instant: picked in the time zone of the browser, given back in UTC, as the API reads it */
export default function Example(): React.ReactNode {
  const [ pickupAt, setPickupAt ] = React.useState<string | null>('2026-12-01T07:30:00.000Z');

  return (
    <Field label={'Pickup at'} hint={pickupAt ?? 'No instant yet'}>
      <DateTimePicker value={pickupAt} onValueChange={setPickupAt} step={30} locale={'en-GB'} labels={labels} />
    </Field>
  );
}
