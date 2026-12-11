import * as React from 'react';

import { Avatar } from '@proedis/ui/display/person';

import type { DataTableColumn } from '@proedis/data-views/data-table';

import type { Round } from '../../data/fixtures';


/* --------
 * Formats
 * -------- */

const DAY = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

const KG = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });


/* --------
 * Columns
 * -------- */

/**
 * The columns of the rounds, written once and shared by the examples. The round cannot leave; the
 * district and the vehicle start off screen, and a search still finds them; the day and the amounts sort
 * from the highest first. A date sorts by its value and shows through its own format; a driver is drawn
 * as an item from what `cell` returns, never narrower than its name.
 */
export const ROUND_COLUMNS: readonly DataTableColumn<Round>[] = [
  {
    name    : 'code',
    header  : 'Round',
    value   : (round) => round.code,
    sortable: true,
    hideable: false
  },
  {
    name    : 'driver',
    header  : 'Driver',
    value   : (round) => round.driver.name,
    cell    : (round) => ({
      leading    : <Avatar {...round.driver.avatar} size={32} />,
      title      : round.driver.name,
      description: round.district
    }),
    sortable: true,
    grow    : true,
    minWidth: 180
  },
  {
    name          : 'district',
    header        : 'District',
    value         : (round) => round.district,
    sortable      : true,
    defaultVisible: false
  },
  {
    name         : 'day',
    header       : 'Day',
    value        : (round) => new Date(round.scheduledAt),
    cell         : (round) => DAY.format(new Date(round.scheduledAt)),
    sortable     : true,
    sortDescFirst: true
  },
  {
    name          : 'vehicle',
    header        : 'Vehicle',
    value         : (round) => round.vehicle,
    defaultVisible: false
  },
  {
    name         : 'stops',
    header       : 'Stops',
    value        : (round) => round.stops,
    align        : 'end',
    sortable     : true,
    sortDescFirst: true
  },
  {
    name         : 'weight',
    header       : 'Weight',
    value        : (round) => round.weightKg,
    cell         : (round) => `${KG.format(round.weightKg)} kg`,
    align        : 'end',
    sortable     : true,
    sortDescFirst: true
  }
];
