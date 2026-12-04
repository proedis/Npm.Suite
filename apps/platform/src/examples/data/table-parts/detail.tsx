import * as React from 'react';

import { ChevronRight } from 'lucide-react';

import { IconButton } from '@proedis/ui/actions/button';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';
import { stopsOf } from './stops';


/**
 * A row opens its detail, the row under it across every column: here a table of its own, with its own
 * density, lines and columns. The control is an IconButton of the application, which names what it
 * opens and says whether it is open.
 */
export default function Example(): React.ReactNode {
  const [ open, setOpen ] = React.useState<ReadonlySet<string>>(new Set([ FEW_ROUNDS[0]?.id ?? '' ]));

  const toggle = (id: string): void => {
    const next = new Set(open);
    if (next.has(id)) {
      next.delete(id);
    }
    else {
      next.add(id);
    }
    setOpen(next);
  };

  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds and their stops'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'open'} kind={'actions'} label={'Stops'} align={'start'} />
            <Table.Column name={'code'}>Round</Table.Column>
            <Table.Column name={'district'} grow>District</Table.Column>
            <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round) => {
            const expanded = open.has(round.id);
            const detailId = `stops-of-${round.id}`;

            return (
              <React.Fragment key={round.id}>
                <Table.Row expanded={expanded}>
                  <Table.Cell>
                    <IconButton
                      size={'sm'}
                      fill={'plain'}
                      label={expanded ? `Hide the stops of ${round.code}` : `Show the stops of ${round.code}`}
                      icon={<ChevronRight className={'transition-transform motion-reduce:transition-none [[data-expanded]_&]:rotate-90'} />}
                      aria-expanded={expanded}
                      aria-controls={expanded ? detailId : undefined}
                      onClick={() => toggle(round.id)}
                    />
                  </Table.Cell>
                  <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                  <Table.Cell>{round.district}</Table.Cell>
                  <Table.Cell>{stopsOf(round.code).length}</Table.Cell>
                </Table.Row>
                {expanded && (
                  <Table.RowDetail id={detailId}>
                    <Table caption={`The stops of ${round.code}`} density={'compact'} frame={'all'}>
                      <Table.Head>
                        <Table.Row>
                          <Table.Column name={'address'} grow>Address</Table.Column>
                          <Table.Column name={'bins'} align={'end'}>Bins</Table.Column>
                        </Table.Row>
                      </Table.Head>
                      <Table.Body>
                        {stopsOf(round.code).map((stop) => (
                          <Table.Row key={stop.id}>
                            <Table.Cell>{stop.address}</Table.Cell>
                            <Table.Cell>{stop.bins}</Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table>
                  </Table.RowDetail>
                )}
              </React.Fragment>
            );
          })}
        </Table.Body>
      </Table>
    </Surface>
  );
}
