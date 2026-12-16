import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { TagsInput } from '@proedis/ui/forms/tags-input';
import { Stack } from '@proedis/ui/layout';

import labels from './labels';


const SIZES = [ 'Small', 'Medium', 'Large' ];

const MANY = [ 'Glass', 'Paper', 'Plastic', 'Organic', 'Metal', 'Wood', 'Textiles', 'Electronics', 'Batteries', 'Bulky waste' ];


export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-md'}>
      <Field label={'Small'}>
        <TagsInput size={'sm'} defaultValue={SIZES} labels={labels} />
      </Field>
      <Field label={'Large'}>
        <TagsInput size={'lg'} defaultValue={SIZES} labels={labels} />
      </Field>
      <Field label={'Many, wrapping, at the maximum'} hint={'At most 10'}>
        <TagsInput max={10} defaultValue={MANY} labels={labels} />
      </Field>
      <Field label={'With an error'} error={'A choice needs at least two options'}>
        <TagsInput defaultValue={[ 'Small' ]} labels={labels} />
      </Field>
      <Field label={'Read only'}>
        <TagsInput readOnly defaultValue={SIZES} labels={labels} />
      </Field>
      <Field label={'Disabled'}>
        <TagsInput disabled defaultValue={SIZES} labels={labels} />
      </Field>
    </Stack>
  );
}
