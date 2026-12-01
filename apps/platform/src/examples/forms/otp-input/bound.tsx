import * as React from 'react';

import { z } from 'zod';

import { BoundField, BoundForm, useSchemaForm } from '@proedis/form';
import { Form } from '@proedis/ui/forms/form';
import { OtpInput } from '@proedis/ui/forms/otp-input';

import { Submitted } from '../bound/Submitted';
import labels from './labels';


const codeSchema = z.object({
  code: z.string().length(6, 'The code has six digits').describe('Code from the app')
});


/** Bound by name, and sent as soon as the sixth digit is in: no button to reach for */
export default function Example(): React.ReactNode {
  const form = useSchemaForm(codeSchema, { defaultValues: { code: '' } });
  const [ submitted, setSubmitted ] = React.useState<z.output<typeof codeSchema>>();

  return (
    <BoundForm form={form} onSubmit={setSubmitted} className={'w-full max-w-md'}>
      <Form.Section>
        <BoundField name={'code'} span={6}>
          <OtpInput length={6} autoSubmit labels={labels} />
        </BoundField>
      </Form.Section>

      <Form.Footer>
        <Form.Submit loadingLabel={'Verifying'}>Verify</Form.Submit>
      </Form.Footer>

      <Submitted value={submitted} />
    </BoundForm>
  );
}
