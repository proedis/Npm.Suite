import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { InputGroup } from '@proedis/ui/forms/input-group';

import type { InputGroupValue } from '@proedis/ui/forms/input-group';


/** A street number and its suffix: two inputs, one frame, one value */
export default function Example(): React.ReactNode {
  const [ streetNumber, setStreetNumber ] = React.useState<InputGroupValue>({ number: '29', suffix: 'A' });

  return (
    <Field label={'Street number'} hint={JSON.stringify(streetNumber)} className={'w-full max-w-xs'}>
      <InputGroup value={streetNumber} onValueChange={setStreetNumber}>
        <InputGroup.Input name={'number'} label={'Number'} placeholder={'No.'} inputMode={'numeric'} />
        <InputGroup.Separator>/</InputGroup.Separator>
        <InputGroup.Input name={'suffix'} label={'Suffix'} className={'w-12 flex-none'} />
      </InputGroup>
    </Field>
  );
}
