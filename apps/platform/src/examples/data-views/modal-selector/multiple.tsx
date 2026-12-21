import * as React from 'react';

import { Plus } from 'lucide-react';

import { Cluster, Stack } from '@proedis/ui/layout';

import { Button } from '@proedis/ui/actions/button';
import { Badge } from '@proedis/ui/display/badge';

import { ModalSelector } from '@proedis/data-views/modal-selector';

import { TYPE_COLUMNS } from './columns';
import { ON_THE_SERVICE, VEHICLE_TYPES } from './fixtures';
import { DISCARD, TYPE_SELECTOR_LABELS } from './labels';

import type { VehicleType } from './fixtures';


/** The types of the service when the page opens */
const INITIAL = VEHICLE_TYPES.filter((type) => ON_THE_SERVICE.has(type.id));

const TAKEN = { note: 'Already there', reason: 'Already on the service' };

/**
 * The vehicle types of a service, added from a dialog: thirty types in memory, those already on the service
 * out of the choice, the save a promise of 600ms the dialog waits for under its veil.
 */
export default function Example(): React.ReactNode {
  const [ open, setOpen ] = React.useState(false);
  const [ types, setTypes ] = React.useState<readonly VehicleType[]>(INITIAL);

  const taken = new Set(types.map((type) => type.id));

  const handleConfirm = (chosen: readonly VehicleType[]): Promise<void> => new Promise((resolve) => {
    setTimeout(() => {
      setTypes((current) => [ ...current, ...chosen ]);
      resolve();
    }, 600);
  });

  return (
    <Stack gap={'sm'} align={'start'}>
      <Cluster gap={'xs'}>
        {types.map((type) => <Badge key={type.id}>{type.code} {type.name}</Badge>)}
      </Cluster>
      <Button fill={'soft'} onClick={() => setOpen(true)}><Plus /> Add types</Button>

      <ModalSelector
        multiple
        open={open}
        onOpenChange={setOpen}
        title={'Add vehicle types'}
        description={'The types the service can be run with.'}
        columns={TYPE_COLUMNS}
        rows={VEHICLE_TYPES}
        rowKey={(type) => type.id}
        rowName={(type) => type.code}
        value={[]}
        unavailable={(type) => (taken.has(type.id) ? TAKEN : undefined)}
        confirmLabel={(count) => (count === 1 ? 'Add 1 type' : `Add ${count} types`)}
        onConfirm={handleConfirm}
        discard={DISCARD}
        empty={'No type matches the search'}
        labels={TYPE_SELECTOR_LABELS}
      />
    </Stack>
  );
}
