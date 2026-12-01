import * as React from 'react';

import { DateTimeRangePicker } from '@proedis/ui/forms/date-time-range-picker';
import { Field } from '@proedis/ui/forms/field';

import type { DateTimeRange } from '@proedis/ui/forms/date-time-range-picker';
import labels from './labels';


/** A closure over two days: the end starts where the start is, and an end before it is reported on leaving */
export default function Example(): React.ReactNode {
  const [ closed, setClosed ] = React.useState<DateTimeRange>({
    from: '2026-12-24T13:00:00.000Z',
    to  : '2026-12-26T07:00:00.000Z'
  });
  const [ error, setError ] = React.useState<string | null>(null);

  return (
    <Field
      label={'Depot closed'}
      error={error ?? undefined}
      hint={`${closed.from ?? '…'} → ${closed.to ?? '…'}`}
    >
      <DateTimeRangePicker
        value={closed}
        onValueChange={setClosed}
        onValidityChange={(validity) => setError(validity?.code === 'order' ? 'The end comes before the start' : null)}
        step={60}
        locale={'en-GB'}
        labels={labels}
      />
    </Field>
  );
}
