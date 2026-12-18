import * as React from 'react';

import { Heading } from '@proedis/ui/display/heading';
import { IconBox } from '@proedis/ui/display/icon-box';
import { Item } from '@proedis/ui/display/item';
import { Combobox } from '@proedis/ui/forms/combobox';
import { Field } from '@proedis/ui/forms/field';

import type { ComboboxItem } from '@proedis/ui/forms/combobox';

import labels from './labels';
import useContractSearch from './useContractSearch';


/** A contract with the state of its service: the record, in the item, read typed by the render */
interface ContractItem extends ComboboxItem {
  readonly state: 'active' | 'suspended' | 'closed';
}

/** The colour of each state, as an application saves it next to the state */
const STATE_COLOR = { active: '#16A34A', suspended: '#D97706', closed: '#9CA3AF' } as const;

const STATES = [ 'active', 'active', 'suspended', 'active', 'closed' ] as const;

/** The search of the other examples answers plain items: here each one gets its state, as a server would send it */
function withState(item: ComboboxItem): ContractItem {
  return { ...item, state: STATES[Number(item.value.slice(-3)) % STATES.length] };
}

function initials(label: string): string {
  return label.split(' ').map((word) => word[0]).join('');
}


export default function Example(): React.ReactNode {
  const search = useContractSearch();
  const [ contract, setContract ] = React.useState<ContractItem | null>(null);

  /* The same array until the answer changes: a new one at every render would reset the highlight */
  const items = React.useMemo(() => search.items.map(withState), [ search.items ]);

  const handleValueChange = React.useCallback((_value: string | null, item: ContractItem | null) => setContract(item), []);

  return (
    <Field
      className={'w-full max-w-md'}
      label={'Contract'}
      description={'The colour of the state and the initials of the holder: type “rossi” or “4812”.'}
    >
      <Combobox
        {...search}
        items={items}
        value={contract?.value ?? null}
        selectedItem={contract}
        onValueChange={handleValueChange}
        renderOption={(item) => (
          <Item gap={2} align={'center'}>
            <Item.Icon>
              <IconBox size={'sm'} color={STATE_COLOR[item.state]} initials={initials(item.label)} aria-hidden />
            </Item.Icon>
            <Item.Heading size={'sm'}>
              <Heading.Title>{item.label}</Heading.Title>
              <Heading.Description>{`${item.code} · ${item.description}`}</Heading.Description>
            </Item.Heading>
          </Item>
        )}
        labels={labels}
      />
    </Field>
  );
}
