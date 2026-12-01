import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { TimeInput } from '@proedis/ui/forms/time-input';
import { Stack } from '@proedis/ui/layout';

import labels from './labels';


export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-sm'}>
      <Field label={'Small'}>
        <TimeInput size={'sm'} defaultValue={'07:45'} labels={labels} />
      </Field>
      <Field label={'Required'} required>
        <TimeInput labels={labels} />
      </Field>
      <Field label={'Read only'}>
        <TimeInput readOnly defaultValue={'12:00'} labels={labels} />
      </Field>
      <Field label={'Disabled'}>
        <TimeInput disabled defaultValue={'12:00'} labels={labels} />
      </Field>
    </Stack>
  );
}
