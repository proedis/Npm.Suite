import * as React from 'react';

import { DataList } from '@proedis/data-views/data-list';
import { Badge } from '@proedis/ui/display/badge';
import { Avatar } from '@proedis/ui/display/person';

import type { DataTableColumn } from '@proedis/data-views/data-table';
import { CUSTOMERS } from '../../data/fixtures';

import { DATA_LIST_LABELS } from './labels';

import type { Customer } from '../../data/fixtures';


/** What the list knows of a customer: what it searches, what it sorts by. None is drawn */
const FIELDS: readonly DataTableColumn<Customer>[] = [
  { name: 'name', header: 'Name', value: (customer) => customer.name, sortable: true },
  { name: 'code', header: 'Code', value: (customer) => customer.code },
  { name: 'town', header: 'Town', value: (customer) => customer.town, sortable: true },
  { name: 'bins', header: 'Bins', value: (customer) => customer.bins, sortable: true }
];

/** Two letters for the avatar: the first of the surname and of the name */
function initialsOf(name: string): string {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2)
    .toUpperCase();
}

/**
 * Two hundred customers as a list: searched and sorted on the fields, cut into pages, each one an item
 * with its avatar, its name, its code and town, and a badge at its end. The engine is the one of DataTable.
 */
export default function Example(): React.ReactNode {
  return (
    <DataList
      caption={'Customers'}
      fields={FIELDS}
      item={(customer) => ({
        leading    : <Avatar kind={'person'} name={customer.name} initials={initialsOf(customer.name)} size={32} />,
        title      : customer.name,
        description: `${customer.code} · ${customer.town}`,
        trailing   : customer.blocked
          ? <Badge tone={'destructive'} fill={'soft'}>Blocked</Badge>
          : <Badge tone={customer.active ? 'success' : 'muted'} fill={'soft'}>{customer.active ? 'Active' : 'Ended'}</Badge>
      })}
      rows={CUSTOMERS}
      rowKey={(customer) => customer.id}
      onRowOpen={() => undefined}
      pageSizes={[ 8, 16 ]}
      empty={'No customer matches'}
      labels={DATA_LIST_LABELS}
      className={'w-full max-w-xl'}
    />
  );
}
