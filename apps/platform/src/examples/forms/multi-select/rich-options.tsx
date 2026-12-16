import * as React from 'react';

import { Trash2 } from 'lucide-react';

import { Heading } from '@proedis/ui/display/heading';
import { IconBox } from '@proedis/ui/display/icon-box';
import { Item } from '@proedis/ui/display/item';
import { Field } from '@proedis/ui/forms/field';
import { MultiSelect } from '@proedis/ui/forms/multi-select';

import type { SelectOption } from '@proedis/ui/forms/multi-select';
import labels from './labels';


/** A kind of waste with the colour of its bin and its code in the European list: the record, in the option */
interface WasteOption extends SelectOption {
  readonly code: string;
  readonly color: string;
}

const WASTE: readonly WasteOption[] = [
  { value: 'paper', label: 'Paper', code: 'EWC 20 01 01', color: '#2563EB' },
  { value: 'plastic', label: 'Plastic', code: 'EWC 20 01 39', color: '#EAB308' },
  { value: 'glass', label: 'Glass', code: 'EWC 20 01 02', color: '#16A34A' },
  { value: 'organic', label: 'Organic', code: 'EWC 20 01 08', color: '#92400E' },
  { value: 'residual', label: 'Residual', code: 'EWC 20 03 01', color: '#6B7280' }
];


export default function Example(): React.ReactNode {
  const [ waste, setWaste ] = React.useState<string[]>([ 'paper', 'glass' ]);

  return (
    <Field
      className={'w-full max-w-sm'}
      label={'Waste collected'}
      description={'The colour of each bin and its code; the chips keep the name.'}
    >
      <MultiSelect
        options={WASTE}
        value={waste}
        onValueChange={setWaste}
        placeholder={'Select'}
        renderOption={(kind) => (
          <Item gap={2} align={'center'}>
            <Item.Icon>
              <IconBox size={'sm'} color={kind.color} aria-hidden>
                <Trash2 />
              </IconBox>
            </Item.Icon>
            <Item.Heading size={'sm'}>
              <Heading.Title>{kind.label}</Heading.Title>
              <Heading.Description>{kind.code}</Heading.Description>
            </Item.Heading>
          </Item>
        )}
        labels={labels}
      />
    </Field>
  );
}
