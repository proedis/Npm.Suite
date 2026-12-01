import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { TimeInput } from '@proedis/ui/forms/time-input';

import type { TimeValidity } from '@proedis/ui/forms/time-input';

import labels from './labels';


/** The limits shape the list and are reported on leaving the field: type 19:30 and leave */
export default function Example(): React.ReactNode {
  const [ validity, setValidity ] = React.useState<TimeValidity>(null);

  return (
    <Field
      label={'Pick-up at the depot'}
      hint={'Between 06:00 and 18:00'}
      error={validity?.code === 'outOfRange' ? 'The depot is open from 06:00 to 18:00' : undefined}
    >
      <TimeInput min={'06:00'} max={'18:00'} step={15} labels={labels} onValidityChange={setValidity} />
    </Field>
  );
}
