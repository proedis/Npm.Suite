import * as React from 'react';

import { Ellipsis, MapPin, Pencil, Trash2 } from 'lucide-react';

import { IconButton } from '@proedis/ui/actions/button';
import { Menu } from '@proedis/ui/actions/menu';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Checkbox } from '@proedis/ui/forms/checkbox';

import { FEW_ROUNDS } from './rows';


/**
 * A column of boxes pinned to the start, a column of actions pinned to the end, both as wide as what
 * they hold; the code of a round opens it, and so does a press anywhere else on its row. The cancelled
 * round is disabled: no trigger, no hover, its own actions only.
 */
export default function Example(): React.ReactNode {
  const [ chosen, setChosen ] = React.useState<ReadonlySet<string>>(new Set());
  const [ opened, setOpened ] = React.useState<string | null>(null);

  const every = chosen.size === FEW_ROUNDS.length;

  const toggle = (id: string, checked: boolean): void => {
    const next = new Set(chosen);
    if (checked) {
      next.add(id);
    }
    else {
      next.delete(id);
    }
    setChosen(next);
  };

  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds, to choose and to open'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'select'} kind={'selection'} pinned={'start'}>
              <Checkbox
                aria-label={'Choose every round'}
                checked={every}
                indeterminate={chosen.size > 0 && !every}
                onCheckedChange={(checked) => setChosen(new Set(checked ? FEW_ROUNDS.map((round) => round.id) : []))}
              />
            </Table.Column>
            <Table.Column name={'code'} pinned={'start'}>Round</Table.Column>
            <Table.Column name={'district'} grow minWidth={140}>District</Table.Column>
            <Table.Column name={'driver'}>Driver</Table.Column>
            <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
            <Table.Column name={'actions'} kind={'actions'} label={'Actions'} pinned={'end'} />
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round) => {
            const cancelled = round.status === 'cancelled';

            return (
              <Table.Row
                key={round.id}
                selected={chosen.has(round.id)}
                highlighted={opened === round.id}
                disabled={cancelled}
              >
                <Table.Cell>
                  <Checkbox
                    aria-label={`Choose ${round.code}`}
                    checked={chosen.has(round.id)}
                    onCheckedChange={(checked) => toggle(round.id, checked)}
                  />
                </Table.Cell>
                <Table.Cell className={'font-mono'}>
                  <Table.RowTrigger onClick={() => setOpened(round.id)}>{round.code}</Table.RowTrigger>
                </Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell>{round.driver.name}</Table.Cell>
                <Table.Cell>{round.stops}</Table.Cell>
                <Table.Cell>
                  {!cancelled && <IconButton size={'sm'} fill={'plain'} label={`Edit ${round.code}`} icon={<Pencil />} />}
                  <IconButton size={'sm'} fill={'plain'} label={`Show ${round.code} on the map`} icon={<MapPin />} />
                  <Menu
                    aria-label={`More actions on ${round.code}`}
                    trigger={<IconButton size={'sm'} fill={'plain'} label={'More actions'} icon={<Ellipsis />} />}
                  >
                    <Menu.Item icon={<Trash2 />} tone={'destructive'} onSelect={() => window.console.info('Cancel', round.code)}>
                      Cancel the round
                    </Menu.Item>
                  </Menu>
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table>
    </Surface>
  );
}
