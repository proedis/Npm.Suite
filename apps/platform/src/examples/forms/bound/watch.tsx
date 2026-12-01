import * as React from 'react';

import { z } from 'zod';

import { BoundField, BoundForm, useSchemaForm, useWatch } from '@proedis/form';
import { nullableString } from '@proedis/zod';
import { Form } from '@proedis/ui/forms/form';
import { Switch } from '@proedis/ui/forms/switch';
import { TextInput } from '@proedis/ui/forms/text-input';

import { Submitted } from './Submitted';


const loadSchema = z.object({
  hazardous: z.boolean(),
  unNumber : nullableString((text) => text.regex(/^\d{4}$/, 'Four digits'))
    .meta({ title: 'UN number', description: 'The four digits on the orange plate' })
});

type LoadInput = z.input<typeof loadSchema>;


/** Asks for the UN number only while the load is hazardous: it alone re-renders when the switch moves */
function HazardousDetails(): React.ReactNode {
  const hazardous = useWatch<LoadInput, 'hazardous'>({ name: 'hazardous' });

  if (!hazardous) {
    return null;
  }

  return (
    <BoundField name={'unNumber'} span={3}>
      <TextInput width={'code'} inputMode={'numeric'} />
    </BoundField>
  );
}


/** A field that depends on another: `useWatch` from the package, react-hook-form never imported */
export default function Example(): React.ReactNode {
  const form = useSchemaForm(loadSchema, { defaultValues: { hazardous: false, unNumber: '' } });
  const [ submitted, setSubmitted ] = React.useState<z.output<typeof loadSchema>>();

  return (
    <BoundForm form={form} onSubmit={setSubmitted} className={'w-full max-w-md'}>
      <Form.Section>
        <BoundField name={'hazardous'} label={undefined} span={6}>
          <Switch>Hazardous load</Switch>
        </BoundField>
        <HazardousDetails />
      </Form.Section>

      <Form.Footer>
        <Form.Submit loadingLabel={'Saving'}>Save</Form.Submit>
      </Form.Footer>

      <Submitted value={submitted} />
    </BoundForm>
  );
}
