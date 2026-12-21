import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import iconBoxProps from 'virtual:ui-props/StrictIconBoxProps';
import themeDoc from 'virtual:ui-theme/display/icon-box';
import { Callout } from '@/docs/Callout';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { refineProps } from '@/docs/refineProps';
import { css, tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/display/icon-box/basic.tsx?example';
import dataColor from '@/examples/display/icon-box/data-color.tsx?example';
import halo from '@/examples/display/icon-box/halo.tsx?example';
import initials from '@/examples/display/icon-box/initials.tsx?example';
import rows from '@/examples/display/icon-box/rows.tsx?example';
import radius from '@/examples/display/icon-box/radius.tsx?example';
import sizes from '@/examples/display/icon-box/sizes.tsx?example';
import tones from '@/examples/display/icon-box/tones.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/display/icon-box');

const PROPS = refineProps(iconBoxProps, {
  fill: { description: 'A tenth of the tone with a hairline, the full colour, or no surface at all.' },
  tone: { description: 'Which of the seven tones, from the same table Badge and Button read.' },
  size: { description: 'The side of the box, its radius and the size of the glyph move together.' }
});


/* --------
 * Page
 * -------- */

function IconBoxPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A box that frames a single icon, sized and toned. The icon arrives as a child from any library: the box
            knows how big the glyph should be and nothing about where it came from, which keeps an icon library out of
            the package.
          </React.Fragment>
        )}
        imports={tsx`
          import { IconBox } from '@proedis/ui/display/icon-box';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Tones and fills'}
          lead={(
            <React.Fragment>
              Three independent axes: how it is filled, which tone, how big. <InlineCode>soft</InlineCode> is the tint of
              the tone and nothing around it; <InlineCode>solid</InlineCode> is the full colour
              with the foreground as the glyph; <InlineCode>subtle</InlineCode> has no surface and keeps the footprint.
            </React.Fragment>
          )}
        >
          <Example of={tones} />
        </Section>

        <Section
          title={'A colour from the data'}
          lead={(
            <React.Fragment>
              The colour an application saved on a type or a state, as a hex, in place of the tone:{' '}
              <InlineCode>{'color={type.color}'}</InlineCode>. <InlineCode>soft</InlineCode> is a tenth of it, with half the
              colour and half the foreground as ink, so a pale one still reads; <InlineCode>solid</InlineCode> is
              the colour itself with a white or a dark ink, whichever contrasts more; <InlineCode>subtle</InlineCode> the
              ink alone. Empty or <InlineCode>null</InlineCode>, the tone paints. It is written inline as{' '}
              <InlineCode>--data-color</InlineCode>, reported as <InlineCode>data-tone=&quot;color&quot;</InlineCode> and{' '}
              <InlineCode>data-color</InlineCode>. Five variables of the theme retune how every colour from the data is
              painted, in IconBox and Badge alike: the tint of the soft fill, how much of the colour its ink keeps, the
              two inks of the solid fill and the contrast below which the light one gives way to the dark. Raise the ink
              mix and a pale colour reads less: 50% is where every colour tried keeps 4.4:1 on a light page.
            </React.Fragment>
          )}
        >
          <Example of={dataColor} />
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --data-color-soft-mix: 15%;                    /* the tint of a soft fill, 10% undeclared */
                --data-color-ink-mix: 60%;                     /* the colour in the soft and subtle ink, 50% undeclared */
                --data-color-ink-light: var(--color-white);    /* the ink on a dark solid colour */
                --data-color-ink-dark: var(--color-zinc-900);  /* the ink on a light solid colour */
                --data-color-ink-light-min-contrast: 1.8;      /* white down to 1.8:1, the ink that contrasts more undeclared */
              }
            `}
          />
        </Section>

        <Section
          title={'Initials in place of an icon'}
          lead={(
            <React.Fragment>
              A thing with no icon shows letters instead: <InlineCode>{'initials={code.slice(0, 2)}'}</InlineCode>. They
              are shown as given, neither cut nor capitalised, at a share of the side
              (<InlineCode>--icon-box-initials-size</InlineCode>, 0.4), so they follow every size, in the ink of the tone or
              of the <InlineCode>color</InlineCode>. The children are ignored while there are initials; the box reports{' '}
              <InlineCode>data-content=&quot;initials&quot;</InlineCode>.
            </React.Fragment>
          )}
        >
          <Example of={initials} />
        </Section>

        <Section
          title={'Sizes'}
          lead={(
            <React.Fragment>
              One number per size scales everything: the side, the glyph (always half of it), the corner and the halo.
              A box keeps the same proportions at every size.
            </React.Fragment>
          )}
        >
          <Example of={sizes} />
          <DocTable
            head={[ 'size', 'Scale', 'Box', 'Glyph', 'Corner by default', 'Where' ]}
            rows={[
              [ <InlineCode key={'s'}>xs</InlineCode>, '0.6', '24px', '12px', '9.6px', 'A dense row, a mark next to a label' ],
              [ <InlineCode key={'s'}>sm</InlineCode>, '0.8', '32px', '16px', '12.8px', 'A compact list' ],
              [ <InlineCode key={'s'}>md</InlineCode>, '1', '40px', '20px', '16px', 'The default: a list row, a card header' ],
              [ <InlineCode key={'s'}>lg</InlineCode>, '1.4', '56px', '28px', '22.4px', 'A summary tile' ],
              [ <InlineCode key={'s'}>xl</InlineCode>, '1.8', '72px', '36px', '28.8px', 'An empty state in a card' ],
              [ <InlineCode key={'s'}>2xl</InlineCode>, '2.2', '88px', '44px', '35.2px', 'An empty state on a page' ]
            ]}
          />
          <Prose>
            <p>
              The glyph size is skipped when the icon already sets its own <InlineCode>size-*</InlineCode> class: that is
              the escape hatch for an icon that needs to be drawn smaller or larger.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Radius'}
          lead={(
            <React.Fragment>
              <InlineCode>radius</InlineCode> is the step a <InlineCode>md</InlineCode> box would show, scaled with the size,
              so a smaller box has a smaller corner in the same proportion. <InlineCode>default</InlineCode> is the theme’s{' '}
              <InlineCode>--icon-box-radius</InlineCode>, <InlineCode>2xl</InlineCode> when undeclared;{' '}
              <InlineCode>none</InlineCode> and <InlineCode>full</InlineCode> are the same at every size, a square and a circle.
            </React.Fragment>
          )}
        >
          <Example of={radius} />
        </Section>

        <Section
          title={'Halo'}
          lead={(
            <React.Fragment>
              <InlineCode>halo</InlineCode> draws two rings around the box in its tone, a quarter and a half of its side
              wide, following its corner. They are shadows of the box itself, so no background around it covers them. It
              belongs to an empty state, never to a header or a row.
            </React.Fragment>
          )}
        >
          <Example of={halo} />
        </Section>

        <Section
          title={'In rows'}
          lead={(
            <React.Fragment>
              <InlineCode>subtle</InlineCode> keeps the footprint of the box without drawing it, so a column of rows stays
              aligned whether or not a row has a surface: the first glyph of every row starts at the same place.
            </React.Fragment>
          )}
        >
          <Example of={rows} />
        </Section>

        <Section
          title={'Theming'}
          lead={'Every variant is reported as an attribute, the cheapest theming surface of the package: one rule retunes every box of a size.'}
        >
          <CodeBlock
            title={'app.css'}
            snippet={css`
              [data-slot='icon-box'][data-size='sm'] {
                width: 2.25rem;
                height: 2.25rem;
              }
            `}
          />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The box adds nothing to the accessibility tree: the icon inside it decides. A decorative icon next to a
              title is <InlineCode>aria-hidden</InlineCode>, which lucide icons are by default; an icon that carries meaning
              alone needs a name of its own. Initials are hidden the same way: the name the box stands beside says it.
            </p>
          </Prose>
          <Callout tone={'warning'} title={'A frame, not a control'}>
            No hover, no press, no focus. A clickable icon is an IconButton: it needs a focus ring, a pressed state and an
            accessible name, which a frame has no business owning.
          </Callout>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={initials}
            rows={[
              { slot: 'icon-box', part: 'The box, its rings with halo', attributes: [ 'data-fill', 'data-tone', 'data-color', 'data-content', 'data-size', 'data-radius', 'data-halo' ] },
              { slot: 'icon-box-initials', part: 'The letters, in place of the icon', attributes: [] }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable
            props={PROPS}
            rest={(
              <React.Fragment>
                Polymorphic: <InlineCode>as</InlineCode> picks the element, a <InlineCode>span</InlineCode> by default, and
                every other prop goes to it.
              </React.Fragment>
            )}
          />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Tone by meaning'}>
              A vehicle in the primary tone, a completed step in success, a destructive action in destructive. A box
              toned for decoration dilutes every toned box on the screen.
            </Guidance>
            <Guidance kind={'dont'} title={'Wrap it in a button'}>
              An icon that does something is an IconButton. Its tooltip and focus come with it.
            </Guidance>
            <Guidance kind={'do'} title={'Use subtle to keep a column aligned'}>
              In a list where only some rows have a toned box, the others take a subtle one of the same size.
            </Guidance>
            <Guidance kind={'dont'} title={'Halo in a header'}>
              The rings are for the one icon of an empty state. In a header they crowd the title.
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

export const Route = createFileRoute('/ui/display/icon-box')({
  component: IconBoxPage
});
