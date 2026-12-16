import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { InputGroup } from '@proedis/ui/forms/input-group';
import { Stack } from '@proedis/ui/layout';

import type { InputGroupProps } from '@proedis/ui/forms/input-group';


/** The same two parts in every state */
function StreetNumber(props: Omit<InputGroupProps, 'children'>): React.ReactNode {
  return (
    <InputGroup defaultValue={{ number: '29', suffix: 'A' }} {...props}>
      <InputGroup.Input name={'number'} label={'Number'} />
      <InputGroup.Separator>/</InputGroup.Separator>
      <InputGroup.Input name={'suffix'} label={'Suffix'} className={'w-12 flex-none'} />
    </InputGroup>
  );
}


export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-xs'}>
      <Field label={'Small'}>
        <StreetNumber size={'sm'} />
      </Field>
      <Field label={'Large'}>
        <StreetNumber size={'lg'} />
      </Field>
      <Field label={'With an error'} error={'No such number on this street'}>
        <StreetNumber />
      </Field>
      <Field label={'Read only'}>
        <StreetNumber readOnly />
      </Field>
      <Field label={'Disabled'}>
        <StreetNumber disabled />
      </Field>
    </Stack>
  );
}
