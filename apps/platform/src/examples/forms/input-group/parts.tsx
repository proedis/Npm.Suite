import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { InputGroup } from '@proedis/ui/forms/input-group';
import { Stack } from '@proedis/ui/layout';


/** Equal parts by default, a short one says so in its class */
export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-sm'}>
      <Field label={'Plate'}>
        <InputGroup defaultValue={{ province: 'BS', number: '482931' }}>
          <InputGroup.Input name={'province'} label={'Province'} className={'w-10 flex-none'} />
          <InputGroup.Separator>-</InputGroup.Separator>
          <InputGroup.Input name={'number'} label={'Number'} />
        </InputGroup>
      </Field>
      <Field label={'Land registry reference'} description={'Sheet, parcel and unit: type the dash to move on'}>
        <InputGroup>
          <InputGroup.Input name={'sheet'} label={'Sheet'} placeholder={'12'} />
          <InputGroup.Separator>-</InputGroup.Separator>
          <InputGroup.Input name={'parcel'} label={'Parcel'} placeholder={'348'} />
          <InputGroup.Separator>-</InputGroup.Separator>
          <InputGroup.Input name={'unit'} label={'Unit'} placeholder={'5'} />
        </InputGroup>
      </Field>
    </Stack>
  );
}
