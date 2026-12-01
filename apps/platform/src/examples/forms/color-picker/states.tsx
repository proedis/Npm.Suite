import * as React from 'react';

import { ColorPicker } from '@proedis/ui/forms/color-picker';
import { Field } from '@proedis/ui/forms/field';
import { Stack } from '@proedis/ui/layout';

import labels from './labels';
import { COLORS } from './options';


export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-xs'}>
      <Field label={'Small'}>
        <ColorPicker size={'sm'} options={COLORS} defaultValue={'#22C55E'} labels={labels} columns={6} />
      </Field>
      <Field label={'Required, empty'} required>
        <ColorPicker options={COLORS} placeholder={'Choose'} labels={labels} columns={6} />
      </Field>
      <Field label={'Read only'}>
        <ColorPicker readOnly options={COLORS} defaultValue={'#F97316'} labels={labels} />
      </Field>
      <Field label={'Disabled'}>
        <ColorPicker disabled options={COLORS} defaultValue={'#6366F1'} labels={labels} />
      </Field>
      <Field label={'With an error'} error={'Choose the colour of the type'}>
        <ColorPicker options={COLORS} placeholder={'Choose'} labels={labels} columns={6} />
      </Field>
    </Stack>
  );
}
