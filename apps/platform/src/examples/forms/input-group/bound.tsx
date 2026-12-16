import * as React from 'react';

import { z } from 'zod';

import { BoundField, BoundForm, useSchemaForm } from '@proedis/form';
import { Form } from '@proedis/ui/forms/form';
import { InputGroup } from '@proedis/ui/forms/input-group';

import { Submitted } from '../bound/Submitted';


/* The rule sits on the object, so its message is the field's: an error on one key would have no line to show on */
const addressSchema = z.object({
  streetNumber: z
    .object({ number: z.string().optional(), suffix: z.string().optional() })
    .refine((value) => (value.number ?? '').trim() !== '', 'Write the street number')
    .describe('Street number')
});


/** Bound by name, as one value: `{}` while empty */
export default function Example(): React.ReactNode {
  const form = useSchemaForm(addressSchema, { defaultValues: { streetNumber: {} } });
  const [ submitted, setSubmitted ] = React.useState<z.output<typeof addressSchema>>();

  return (
    <BoundForm form={form} onSubmit={setSubmitted} className={'w-full max-w-md'}>
      <Form.Section>
        <BoundField name={'streetNumber'} span={3}>
          <InputGroup>
            <InputGroup.Input name={'number'} label={'Number'} />
            <InputGroup.Separator>/</InputGroup.Separator>
            <InputGroup.Input name={'suffix'} label={'Suffix'} className={'w-12 flex-none'} />
          </InputGroup>
        </BoundField>
      </Form.Section>

      <Form.Footer>
        <Form.Submit loadingLabel={'Saving'}>Save</Form.Submit>
      </Form.Footer>

      <Submitted value={submitted} />
    </BoundForm>
  );
}
