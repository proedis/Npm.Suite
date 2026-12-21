import * as React from 'react';

import { Stack } from '@proedis/ui/layout';

import { Button } from '@proedis/ui/actions/button';

import { ModalSelector } from '@proedis/data-views/modal-selector';

import { TYPE_COLUMNS } from './columns';
import { VEHICLE_TYPES } from './fixtures';
import { TYPE_SELECTOR_LABELS } from './labels';

import type { VehicleType } from './fixtures';


/** One type, chosen by pressing its row: the row stays marked, Choose hands it */
export default function Example(): React.ReactNode {
  const [ open, setOpen ] = React.useState(false);
  const [ type, setType ] = React.useState<VehicleType | null>(null);

  return (
    <Stack gap={'sm'} align={'start'}>
      <span className={'text-sm text-muted-foreground'}>{type === null ? 'No type chosen' : `${type.code} ${type.name}`}</span>
      <Button fill={'soft'} onClick={() => setOpen(true)}>Choose a type</Button>

      <ModalSelector
        open={open}
        onOpenChange={setOpen}
        title={'Choose the vehicle type'}
        columns={TYPE_COLUMNS}
        rows={VEHICLE_TYPES}
        rowKey={(vehicle) => vehicle.id}
        rowName={(vehicle) => vehicle.code}
        value={type}
        confirmLabel={() => 'Choose'}
        onConfirm={setType}
        empty={'No type matches the search'}
        labels={TYPE_SELECTOR_LABELS}
      />
    </Stack>
  );
}
