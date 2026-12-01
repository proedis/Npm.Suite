import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { OtpInput } from '@proedis/ui/forms/otp-input';
import { Stack } from '@proedis/ui/layout';

import labels from './labels';


export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-sm'}>
      <Field label={'Small'}>
        <OtpInput size={'sm'} length={6} defaultValue={'4821'} labels={labels} />
      </Field>
      <Field label={'Large, for a sign-in page'}>
        <OtpInput size={'lg'} length={6} labels={labels} />
      </Field>
      <Field label={'Masked'}>
        <OtpInput mask length={4} defaultValue={'1234'} labels={labels} />
      </Field>
      <Field label={'With an error'} error={'The code has expired: ask for a new one'}>
        <OtpInput length={6} defaultValue={'204816'} labels={labels} />
      </Field>
      <Field label={'Read only'}>
        <OtpInput readOnly length={6} defaultValue={'204816'} labels={labels} />
      </Field>
      <Field label={'Disabled'}>
        <OtpInput disabled length={6} defaultValue={'204816'} labels={labels} />
      </Field>
    </Stack>
  );
}
