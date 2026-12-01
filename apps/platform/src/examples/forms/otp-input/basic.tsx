import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { OtpInput } from '@proedis/ui/forms/otp-input';

import labels from './labels';


/** Six digits: the last one typed, or a paste, completes the code */
export default function Example(): React.ReactNode {
  const [ code, setCode ] = React.useState('');
  const [ completed, setCompleted ] = React.useState<string | null>(null);

  const handleChange = (next: string): void => {
    setCode(next);
    setCompleted(null);
  };

  return (
    <Field label={'Verification code'} hint={completed ? `Complete: ${completed}` : `${code.length} of 6`}>
      <OtpInput length={6} value={code} onValueChange={handleChange} onComplete={setCompleted} labels={labels} />
    </Field>
  );
}
