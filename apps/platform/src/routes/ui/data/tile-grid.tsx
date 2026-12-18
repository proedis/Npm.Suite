import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import tileProps from 'virtual:ui-props/StrictTileGridTileProps';
import gridProps from 'virtual:ui-props/StrictTileGridProps';
import themeDoc from 'virtual:ui-theme/data/tile-grid';
import { Callout } from '@/docs/Callout';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import dashboard from '@/examples/data/tile-grid/dashboard.tsx?example';
import labels from '@/examples/data/tile-grid/labels.ts?source';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/tile-grid');


/* --------
 * Page
 * -------- */

function TileGridPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            Tiles that the user moves, resizes and removes, each of a size from a catalogue you give: the home of an
            application made of widgets. A list of tiles, each with its size, laid out by the grid with no holes.
          </React.Fragment>
        )}
        imports={tsx`
          import { moveItem, TileGrid } from '@proedis/ui/data/tile-grid';
          import type { TileGridLabels, TileGridMove, TileGridResize, TileGridSizes } from '@proedis/ui/data/tile-grid';
        `}
      />

      <PageBody>
        <Example of={dashboard} />

        <Section
          title={'A list, not a canvas'}
          lead={(
            <React.Fragment>
              The tiles are in an order and each has a size, a name of the catalogue in <InlineCode>sizes</InlineCode>; the
              grid places them row by row and fills a hole with a tile that comes later. Moving a tile changes its place in
              the order, resizing it picks another of its sizes. The grid keeps nothing: it reports each change, and the
              tiles, their catalogue and where they are saved are yours.
            </React.Fragment>
          )}
        >
          <CodeBlock
            snippet={tsx`
              const sizes = {
                small : { label: 'Small', columns: 1, rows: 1 },
                wide  : { label: 'Wide', columns: 2, rows: 1 },
                hero  : { label: 'Hero', columns: 3, rows: 2 },
                banner: { label: 'Banner', columns: 'full', rows: 1 }
              } satisfies TileGridSizes;
            `}
          />
          <CodeBlock
            snippet={tsx`
              <TileGrid
                sizes={sizes}
                editing={editing}
                onReorder={({ from, to }) => setWidgets((current) => moveItem(current, from, to))}
                onResize={({ key, size }) => setWidgets((current) => current.map((w) => (w.id === key ? { ...w, size } : w)))}
                onRemove={(key) => setWidgets((current) => current.filter((w) => w.id !== key))}
                labels={tileLabels}
              >
                {widgets.map((widget) => (
                  <TileGrid.Tile key={widget.id} id={widget.id} label={widget.title} size={widget.size} sizes={widget.sizes}>
                    <Surface>…</Surface>
                  </TileGrid.Tile>
                ))}
              </TileGrid>
            `}
          />
          <Prose>
            <p>
              A size spans 1 to 6 columns or the whole row (<InlineCode>full</InlineCode>), by 1 to 4 rows. Every row
              is <InlineCode>--tile-grid-row-height</InlineCode> tall, 10rem by default, so a tile two rows tall is twice a
              small one.{' '}
              <InlineCode>columns</InlineCode> sets the count per breakpoint, two at least, and a size wider than the
              grid takes the whole row: on a phone a hero of three columns is two. A tile offers only the sizes in its own{' '}
              <InlineCode>sizes</InlineCode>, and without <InlineCode>onResize</InlineCode> or{' '}
              <InlineCode>onRemove</InlineCode> the bar shows neither control.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Editing'}
          lead={(
            <React.Fragment>
              Outside <InlineCode>editing</InlineCode> the grid is a plain grid and the tiles are pressed as their content
              says. While editing, the content of every tile is out of reach, so a press opens nothing: a tile is dragged
              from anywhere, after a short hold under a finger, and a bar at its corner offers its sizes and its removal.
              The opposite corner, pulled, stretches the tile under the pointer while the others make room for the
              accepted size nearest to it, dotted under the tile; on the release it settles into that size, and Esc
              gives it back.
            </React.Fragment>
          )}
        >
          <Callout title={'Holes filled, order kept'}>
            A small tile after a large one may be drawn before it, in a hole the large one left. Tab and a screen reader
            follow the order of the list, and every move is announced with its position in it.
          </Callout>
          <Prose>
            <p>
              While a tile moves, the other tiles and the slot it will land in are dotted in{' '}
              <InlineCode>--tile-grid-drop-color</InlineCode>: by default the quiet ink,{' '}
              <InlineCode>--muted-foreground</InlineCode>, at 40%. The strength is in the colour, so a theme that declares
              the variable draws it as declared, at full strength or with an alpha of its own. The corners of a tile and of
              the dotted slots are those of a <InlineCode>Surface</InlineCode>, <InlineCode>--surface-radius</InlineCode>,
              so the outline follows the content a tile holds most often.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              While editing, every tile is a stop of Tab, named by its <InlineCode>label</InlineCode> and described by{' '}
              <InlineCode>labels.instructions</InlineCode>; its size menu and its remove button follow it. The corner is
              for a pointer and hidden from assistive technology: the menu offers the same sizes. Picking up,
              every move, the drop, a move given up and a new size are announced. A removed tile hands the focus to the
              one after it.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Space Enter</InlineCode>, 'Picks the tile up; again, drops it.' ],
              [ <InlineCode key={'k'}>← →</InlineCode>, 'Moves it one place in the order.' ],
              [ <InlineCode key={'k'}>↑ ↓</InlineCode>, 'Moves it to the place of the tile above or below.' ],
              [ <InlineCode key={'k'}>Home End</InlineCode>, 'Moves it to the first or the last place.' ],
              [ <InlineCode key={'k'}>Esc</InlineCode>, 'Puts it back where it was, during a drag too.' ]
            ]}
          />
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={dashboard}
            rows={[
              { slot: 'tile-grid', part: 'The grid, a <ul>', attributes: [ 'data-editing', 'data-dragging', 'data-resizing' ] },
              {
                slot      : 'tile-grid-tile',
                part      : 'A tile, a <li>',
                attributes: [ 'data-size', 'data-editing', 'data-dragging', 'data-drop-target', 'data-resizing' ]
              },
              { slot: 'tile-grid-tile-content', part: 'What the caller draws in a tile, out of reach while editing' },
              { slot: 'tile-grid-tile-toolbar', part: 'The size menu and the remove button, while editing' },
              { slot: 'tile-grid-tile-resize', part: 'The corner that resizes a tile, while editing' },
              { slot: 'tile-grid-instructions', part: 'How to move a tile from the keyboard' },
              { slot: 'tile-grid-status', part: 'The announcements, for a screen reader' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'TileGrid'} id={'api-tile-grid'}>
            <PropsTable props={gridProps} rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<ul>'}</InlineCode>.</React.Fragment>} />
          </SubSection>
          <SubSection title={'TileGrid.Tile'} id={'api-tile-grid-tile'}>
            <PropsTable props={tileProps} rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<li>'}</InlineCode>.</React.Fragment>} />
          </SubSection>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'A home each user arranges'}>
              Widgets chosen from a catalogue, a few sizes each, saved per account.
            </Guidance>
            <Guidance kind={'dont'} title={'A layout of a page'}>
              A page the application designs is a <InlineCode>Stack</InlineCode> with columns or a{' '}
              <InlineCode>Grid</InlineCode>: nothing there is moved by the user.
            </Guidance>
          </GuidanceGrid>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}


/* --------
 * Route
 * -------- */

export const Route = createFileRoute('/ui/data/tile-grid')({
  component: TileGridPage
});
