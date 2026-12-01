import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { OtpInput } from '@proedis/ui/forms/otp-input';

import labels from './labels';


/** A recovery code: letters and digits, read in uppercase, in two groups of four */
export default function Example(): React.ReactNode {
  const [ code, setCode ] = React.useState('');

  return (
    <Field label={'Recovery code'} hint={code || 'Paste it as it is: the dash and the spaces are dropped'}>
      <OtpInput length={8} characters={'alphanumeric'} groups={[ 4, 4 ]} value={code} onValueChange={setCode} labels={labels} />
    </Field>
  );
}
