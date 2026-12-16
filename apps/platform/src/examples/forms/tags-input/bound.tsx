import * as React from 'react';

import { z } from 'zod';

import { BoundField, BoundForm, useSchemaForm } from '@proedis/form';
import { Form } from '@proedis/ui/forms/form';
import { TagsInput } from '@proedis/ui/forms/tags-input';

import { Submitted } from '../bound/Submitted';
import labels from './labels';


const fieldSchema = z.object({
  options: z
    .array(z.string().max(40, 'An option is at most 40 characters'))
    .min(2, 'A choice needs at least two options')
    .max(10)
    .describe('Options')
});


/** Bound by name as a list: the schema gives the asterisk and the bounds, `max` the limit while typing */
export default function Example(): React.ReactNode {
  const form = useSchemaForm(fieldSchema, { defaultValues: { options: [] } });
  const [ submitted, setSubmitted ] = React.useState<z.output<typeof fieldSchema>>();

  return (
    <BoundForm form={form} onSubmit={setSubmitted} className={'w-full max-w-md'}>
      <Form.Section>
        <BoundField name={'options'} span={6}>
          <TagsInput max={10} placeholder={'Add an option'} labels={labels} />
        </BoundField>
      </Form.Section>

      <Form.Footer>
        <Form.Submit loadingLabel={'Saving'}>Save</Form.Submit>
      </Form.Footer>

      <Submitted value={submitted} />
    </BoundForm>
  );
}
