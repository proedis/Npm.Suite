import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/**
 * Columns a person widens or narrows by the edge of their header: dragged, or with the arrows once the
 * handle has the focus, Enter or a double press giving a column back its own width. The widths are the
 * page's, a state it could keep.
 */
export default function Example(): React.ReactNode {
  const [ widths, setWidths ] = React.useState<Readonly<Record<string, number>>>({});

  const resize = (name: string) => (width: number | undefined): void => {
    setWidths((current) => {
      const { [name]: _previous, ...others } = current;
      return width === undefined ? others : { ...others, [name]: width };
    });
  };

  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds, with the widths chosen'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'} width={widths.code} resizable onResize={resize('code')} resizeLabel={'Width of Round'}>
              Round
            </Table.Column>
            <Table.Column
              name={'district'}
              width={widths.district}
              resizable
              onResize={resize('district')}
              resizeLabel={'Width of District'}
            >
              District
            </Table.Column>
            <Table.Column name={'driver'} width={widths.driver} resizable onResize={resize('driver')} resizeLabel={'Width of Driver'}>
              Driver
            </Table.Column>
            <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{round.driver.name}</Table.Cell>
              <Table.Cell>{round.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
