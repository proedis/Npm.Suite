import * as React from 'react';

import { Bus, Car, Forklift, Truck } from 'lucide-react';

import { BadgeDot } from '@proedis/ui/display/badge-dot';
import { Heading } from '@proedis/ui/display/heading';
import { IconBox } from '@proedis/ui/display/icon-box';
import { Item } from '@proedis/ui/display/item';
import { Field } from '@proedis/ui/forms/field';
import { Select } from '@proedis/ui/forms/select';
import { Grid, Stack } from '@proedis/ui/layout';

import type { SelectOption } from '@proedis/ui/forms/select';
import labels from './labels';


/** A vehicle of the fleet: the option carries the fields of its record, and the render reads them typed */
interface VehicleOption extends SelectOption {
  readonly plate: string;
  readonly kind: 'truck' | 'van' | 'car' | 'forklift';
  readonly color: string;
}

const VEHICLES: readonly VehicleOption[] = [
  { value: 'v-12', label: 'Compactor 12', plate: 'FG 482 KT', kind: 'truck', color: '#16A34A' },
  { value: 'v-07', label: 'Crane truck 7', plate: 'EZ 913 PL', kind: 'truck', color: '#2563EB' },
  { value: 'v-21', label: 'Van 21', plate: 'GB 207 AX', kind: 'van', color: '#D97706' },
  { value: 'v-03', label: 'Car 3', plate: 'FX 664 RM', kind: 'car', color: '#7C3AED' },
  { value: 'v-30', label: 'Forklift 30', plate: 'Depot only', kind: 'forklift', color: '#DB2777', disabled: true }
];

const ICONS = { truck: Truck, van: Bus, car: Car, forklift: Forklift } as const;


/** A state of a round, from an enum: a colour and a name */
interface StateOption extends SelectOption {
  readonly color: string;
}

const STATES: readonly StateOption[] = [
  { value: 'planned', label: 'Planned', color: '#64748B' },
  { value: 'running', label: 'Running', color: '#2563EB' },
  { value: 'done', label: 'Done', color: '#16A34A' },
  { value: 'stopped', label: 'Stopped', color: '#DC2626' }
];


function vehicleIcon(vehicle: VehicleOption, size: 'xs' | 'sm'): React.ReactNode {
  const Icon = ICONS[vehicle.kind];

  return (
    <IconBox size={size} color={vehicle.color} aria-hidden>
      <Icon />
    </IconBox>
  );
}


export default function Example(): React.ReactNode {
  return (
    <Grid fill={'fit'} gap={'lg'} className={'w-full max-w-2xl'}>
      <Field label={'Vehicle'} description={'The icon and the plate of every vehicle; the field keeps the icon.'}>
        <Select
          options={VEHICLES}
          defaultValue={'v-07'}
          renderOption={(vehicle) => (
            <Item gap={2} align={'center'}>
              <Item.Icon>{vehicleIcon(vehicle, 'sm')}</Item.Icon>
              <Item.Heading size={'sm'}>
                <Heading.Title>{vehicle.label}</Heading.Title>
                <Heading.Description>{vehicle.plate}</Heading.Description>
              </Item.Heading>
            </Item>
          )}
          renderValue={(vehicle) => (
            <Stack as={'span'} direction={'horizontal'} align={'center'} gap={'xs'}>
              {vehicleIcon(vehicle, 'xs')}
              <span className={'truncate'}>{vehicle.label}</span>
            </Stack>
          )}
          labels={labels}
        />
      </Field>

      <Field label={'State of the round'}>
        <Select
          options={STATES}
          placeholder={'Select'}
          renderOption={(state) => (
            <Stack as={'span'} direction={'horizontal'} align={'center'} gap={'xs'}>
              <BadgeDot color={state.color} />
              {state.label}
            </Stack>
          )}
          renderValue={(state) => (
            <Stack as={'span'} direction={'horizontal'} align={'center'} gap={'xs'}>
              <BadgeDot color={state.color} />
              {state.label}
            </Stack>
          )}
          labels={labels}
        />
      </Field>
    </Grid>
  );
}
