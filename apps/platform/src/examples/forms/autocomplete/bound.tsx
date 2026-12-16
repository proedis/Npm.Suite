import * as React from 'react';

import { z } from 'zod';

import { BoundField, BoundForm, useSchemaForm } from '@proedis/form';
import { Autocomplete } from '@proedis/ui/forms/autocomplete';
import { Form } from '@proedis/ui/forms/form';

import { Submitted } from '../bound/Submitted';
import labels from './labels';
import { STREETS } from './streets';


const addressSchema = z.object({
  street: z
    .string()
    .trim()
    .min(1, 'Write the street')
    .max(80)
    .describe('Street')
});


/** Bound by name like a TextInput: the value is the text, empty as "" */
export default function Example(): React.ReactNode {
  const form = useSchemaForm(addressSchema, { defaultValues: { street: '' } });
  const [ submitted, setSubmitted ] = React.useState<z.output<typeof addressSchema>>();

  return (
    <BoundForm form={form} onSubmit={setSubmitted} className={'w-full max-w-md'}>
      <Form.Section>
        <BoundField name={'street'} span={4}>
          <Autocomplete suggestions={STREETS} labels={labels} />
        </BoundField>
      </Form.Section>

      <Form.Footer>
        <Form.Submit loadingLabel={'Saving'}>Save</Form.Submit>
      </Form.Footer>

      <Submitted value={submitted} />
    </BoundForm>
  );
}
