import * as React from 'react';

import { DatePicker } from '@proedis/dates/date-picker';
import { Field } from '@proedis/ui/forms/field';
import { Form } from '@proedis/ui/forms/form';
import { TextInput } from '@proedis/ui/forms/text-input';

import labels from './labels';


/** A period whose end may stay empty: two dates on half a row each, filling it like the field above */
export default function Example(): React.ReactNode {
  return (
    <Form className={'w-full max-w-2xl'}>
      <Form.Section title={'Contract'} description={'The end may stay open'}>
        <Field span={6} required label={'Customer'}>
          <TextInput defaultValue={'North district works'} />
        </Field>
        <Field span={3} required label={'Starts on'}>
          <DatePicker block locale={'en-GB'} defaultValue={'2026-12-01'} labels={labels} />
        </Field>
        <Field span={3} label={'Ends on'}>
          <DatePicker block locale={'en-GB'} labels={labels} />
        </Field>
        <Field span={3} label={'Signed on (no block)'}>
          <DatePicker locale={'en-GB'} defaultValue={'2026-11-20'} labels={labels} />
        </Field>
      </Form.Section>
    </Form>
  );
}
