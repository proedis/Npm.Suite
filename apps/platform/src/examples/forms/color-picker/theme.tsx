import * as React from 'react';

import { ColorPicker } from '@proedis/ui/forms/color-picker';
import { Field } from '@proedis/ui/forms/field';

import labels from './labels';
import { THEME_COLORS } from './options';


/** The value is a name, the swatch is painted with the theme: switch to dark and the swatches follow */
export default function Example(): React.ReactNode {
  return (
    <Field label={'Tone of the category'} className={'w-full max-w-xs'}>
      <ColorPicker options={THEME_COLORS} defaultValue={'success'} placeholder={'Choose'} labels={labels} columns={6} />
    </Field>
  );
}
