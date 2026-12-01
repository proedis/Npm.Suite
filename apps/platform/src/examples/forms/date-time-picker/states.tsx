import * as React from 'react';

import { DateTimePicker } from '@proedis/ui/forms/date-time-picker';
import { Field } from '@proedis/ui/forms/field';
import { Stack } from '@proedis/ui/layout';

import labels from './labels';


const AT = '2026-12-01T07:30:00.000Z';


export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-md'}>
      <Field label={'Small'}>
        <DateTimePicker size={'sm'} defaultValue={AT} locale={'en-GB'} labels={labels} />
      </Field>
      <Field label={'Required'} required>
        <DateTimePicker locale={'en-GB'} labels={labels} />
      </Field>
      <Field label={'Read only'}>
        <DateTimePicker readOnly defaultValue={AT} locale={'en-GB'} labels={labels} />
      </Field>
      <Field label={'Disabled'}>
        <DateTimePicker disabled defaultValue={AT} locale={'en-GB'} labels={labels} />
      </Field>
    </Stack>
  );
}
