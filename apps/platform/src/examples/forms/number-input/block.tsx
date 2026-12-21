import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { Form } from '@proedis/ui/forms/form';
import { NumberInput } from '@proedis/ui/forms/number-input';
import { TextInput } from '@proedis/ui/forms/text-input';


/** Numbers on half a row each, filling it like the field above; the last keeps the width of its value */
export default function Example(): React.ReactNode {
  return (
    <Form className={'w-full max-w-2xl'}>
      <Form.Section title={'Service'} description={'What a round of collection carries'}>
        <Field span={6} required label={'Name'}>
          <TextInput defaultValue={'Glass, north district'} />
        </Field>
        <Field span={3} required label={'Bins per round'}>
          <NumberInput block defaultValue={120} max={999} />
        </Field>
        <Field span={3} label={'Load limit'}>
          <NumberInput block defaultValue={12000} max={44000} suffix={'kg'} locale={'en-GB'} />
        </Field>
        <Field span={3} label={'Rounds a week (no block)'}>
          <NumberInput defaultValue={3} max={14} />
        </Field>
      </Form.Section>
    </Form>
  );
}
