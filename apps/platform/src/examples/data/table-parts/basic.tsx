import * as React from 'react';

import { Ellipsis, MapPin, Pencil, Trash2 } from 'lucide-react';

import { IconButton } from '@proedis/ui/actions/button';
import { Menu } from '@proedis/ui/actions/menu';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/**
 * A table drawn from its parts: the header, the rows, and the column of the actions, as wide as the two
 * buttons and the menu it holds and not a pixel more.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Collection rounds'}>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>Round</Table.HeaderCell>
            <Table.HeaderCell>District</Table.HeaderCell>
            <Table.HeaderCell>Driver</Table.HeaderCell>
            <Table.HeaderCell align={'end'}>Stops</Table.HeaderCell>
            <Table.ActionsHeader label={'Actions'} />
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{round.driver.name}</Table.Cell>
              <Table.Cell align={'end'}>{round.stops}</Table.Cell>
              <Table.ActionsCell>
                <IconButton size={'sm'} fill={'plain'} label={`Edit ${round.code}`} icon={<Pencil />} />
                <IconButton size={'sm'} fill={'plain'} label={`Show ${round.code} on the map`} icon={<MapPin />} />
                <Menu
                  aria-label={`More actions on ${round.code}`}
                  trigger={<IconButton size={'sm'} fill={'plain'} label={'More actions'} icon={<Ellipsis />} />}
                >
                  <Menu.Item icon={<Trash2 />} tone={'destructive'} onSelect={() => window.console.info('Cancel', round.code)}>
                    Cancel the round
                  </Menu.Item>
                </Menu>
              </Table.ActionsCell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
