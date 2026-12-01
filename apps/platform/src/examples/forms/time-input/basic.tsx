import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { TimeInput } from '@proedis/ui/forms/time-input';

import labels from './labels';


/** A time of day: typed in two segments, or picked from the times every half hour */
export default function Example(): React.ReactNode {
  const [ time, setTime ] = React.useState<string | null>('08:30');

  return (
    <Field label={'Opens at'} hint={time ?? 'No time'}>
      <TimeInput value={time} onValueChange={setTime} step={30} labels={labels} />
    </Field>
  );
}
