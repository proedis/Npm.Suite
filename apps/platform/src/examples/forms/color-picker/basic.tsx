import * as React from 'react';

import { ColorPicker } from '@proedis/ui/forms/color-picker';
import { Field } from '@proedis/ui/forms/field';

import labels from './labels';
import { COLORS } from './options';


/** The colour of a type of vehicle: a grid of the product's colours, the value the hex Orbit saves */
export default function Example(): React.ReactNode {
  const [ color, setColor ] = React.useState<string | null>('#3B82F6');

  return (
    <Field label={'Colour'} hint={color ?? 'No colour'} className={'w-full max-w-xs'}>
      <ColorPicker options={COLORS} value={color} onValueChange={setColor} placeholder={'Choose'} labels={labels} columns={6} />
    </Field>
  );
}
