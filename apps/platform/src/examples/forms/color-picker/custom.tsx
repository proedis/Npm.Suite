import * as React from 'react';

import { ColorPicker } from '@proedis/ui/forms/color-picker';
import { Field } from '@proedis/ui/forms/field';

import labels from './labels';
import { COLORS } from './options';


/** The palette, and any colour typed as a hex in the search: "#0f766e", "0F766E" or "#abc" */
export default function Example(): React.ReactNode {
  const [ color, setColor ] = React.useState<string | null>('#0F766E');

  return (
    <Field label={'Colour of the brand'} hint={color ?? 'No colour'} className={'w-full max-w-xs'}>
      <ColorPicker
        options={COLORS}
        allowCustom
        value={color}
        onValueChange={setColor}
        placeholder={'Choose or type a hex'}
        labels={{ ...labels, search: 'Search, or type a hex', custom: (hex) => `Custom ${hex}` }}
        columns={6}
      />
    </Field>
  );
}
