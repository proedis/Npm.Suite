import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import imageBoxProps from 'virtual:ui-props/StrictImageBoxProps';
import themeDoc from 'virtual:ui-theme/display/image-box';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { refineProps } from '@/docs/refineProps';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/display/image-box/basic.tsx?example';
import fallback from '@/examples/display/image-box/fallback.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/display/image-box');

const PROPS = refineProps(imageBoxProps, {
  size: { description: 'The side and the corner of the frame, the same as an IconBox of that size.' }
});


/* --------
 * Page
 * -------- */

function ImageBoxPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The image of a record, its logo, in the side and corner of an{' '}
            <Link to={'/ui/display/icon-box'}>IconBox</Link>, and that IconBox when there is no image or the image does
            not load. Shown whole, with no tint and no frame.
          </React.Fragment>
        )}
        imports={tsx`
          import { ImageBox } from '@proedis/ui/display/image-box';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'The IconBox in its place'}
          lead={(
            <React.Fragment>
              Every prop of IconBox but <InlineCode>halo</InlineCode> goes to the box drawn when{' '}
              <InlineCode>src</InlineCode> is empty or <InlineCode>null</InlineCode>, or the image fails: the icon as a
              child, or <InlineCode>initials</InlineCode>, in a tone or a <InlineCode>color</InlineCode>. The image is
              shown whole (<InlineCode>object-contain</InlineCode>) at every size, a wide logo as much as a square one.
            </React.Fragment>
          )}
        >
          <Example of={fallback} />
        </Section>

        <Section title={'While it loads'}>
          <Prose>
            <p>
              The frame stays empty for the first 300ms, then shows the IconBox if the image has not arrived yet, and
              the image replaces it when it does. An image from the cache lands well within that time, so a header
              that has its logo never flashes its icon first; on a slow network the icon holds the place.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              Decorative, as the icon it replaces: the image has an empty <InlineCode>alt</InlineCode>, since the box
              stands beside the name of what it shows. A logo that is the only name of something on the screen needs a
              visible name next to it, not a description of the picture.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={fallback}
            rows={[
              { slot: 'image-box', part: 'The frame, the side and corner of an IconBox', attributes: [ 'data-size', 'data-radius', 'data-status' ] },
              { slot: 'image-box-image', part: 'The image, once loaded', attributes: [] },
              { slot: 'icon-box', part: 'The IconBox drawn when there is no image', attributes: [ 'data-fill', 'data-tone', 'data-color', 'data-content', 'data-size', 'data-radius' ] }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable
            props={PROPS}
            rest={(
              <React.Fragment>
                The props of <Link to={'/ui/display/icon-box'}>IconBox</Link> but <InlineCode>halo</InlineCode> (the
                children, <InlineCode>initials</InlineCode>, <InlineCode>fill</InlineCode>, <InlineCode>tone</InlineCode>,{' '}
                <InlineCode>color</InlineCode>) go to the IconBox drawn in place of the image; every other prop to the frame,
                a <InlineCode>span</InlineCode>. Not polymorphic: the frame is Base UI&apos;s Avatar.
              </React.Fragment>
            )}
          />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Pass the icon every time'}>
              The image can be gone tomorrow. The children, or the initials, are what the record shows then.
            </Guidance>
            <Guidance kind={'dont'} title={'Use it for a person'}>
              A person is an Avatar: a circle, with initials of a name and a presence.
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

export const Route = createFileRoute('/ui/display/image-box')({
  component: ImageBoxPage
});
