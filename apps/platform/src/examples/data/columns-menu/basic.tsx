import * as React from 'react';

import { ColumnsMenu } from '@proedis/ui/data/columns-menu';


/** The columns of a list of rounds and the ones shown by default */
const COLUMNS = [
  { id: 'code', label: 'Round', locked: true, description: 'The code always stays' },
  { id: 'district', label: 'District' },
  { id: 'driver', label: 'Driver' },
  { id: 'vehicle', label: 'Vehicle', hidden: true },
  { id: 'status', label: 'Status' },
  { id: 'weight', label: 'Collected', hidden: true }
];

const DEFAULT = Object.fromEntries(COLUMNS.map((column) => [ column.id, !column.hidden ]));


export default function Example(): React.ReactNode {
  const [ visible, setVisible ] = React.useState<Record<string, boolean>>(DEFAULT);

  const changed = COLUMNS.filter((column) => visible[column.id] !== DEFAULT[column.id]).length;

  return (
    <ColumnsMenu
      columns={COLUMNS.map((column) => ({ ...column, visible: visible[column.id] ?? false }))}
      onVisibleChange={(id, next) => setVisible((current) => ({ ...current, [id]: next }))}
      onReset={() => setVisible(DEFAULT)}
      changed={changed}
      labels={{ columns: 'Columns', reset: 'Restore the default columns', close: 'Close', changed: (count) => `${count} changed` }}
    />
  );
}
