import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import descriptionProps from 'virtual:ui-props/StrictTimelineDescriptionProps';
import eventProps from 'virtual:ui-props/StrictTimelineEventProps';
import metaProps from 'virtual:ui-props/StrictTimelineMetaProps';
import timeProps from 'virtual:ui-props/StrictTimelineTimeProps';
import titleProps from 'virtual:ui-props/StrictTimelineTitleProps';
import timelineProps from 'virtual:ui-props/StrictTimelineProps';
import themeDoc from 'virtual:ui-theme/data/timeline';
import { Callout } from '@/docs/Callout';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import collapsed from '@/examples/data/timeline/collapsed.tsx?example';
import horizontal from '@/examples/data/timeline/horizontal.tsx?example';
import marker from '@/examples/data/timeline/marker.tsx?example';
import states from '@/examples/data/timeline/states.tsx?example';
import statesLoading from '@/examples/data/timeline/states-loading.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/timeline');


/* --------
 * Page
 * -------- */

function TimelinePage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A sequence of events in time: the steps of the state of a record, the history of a report, a log of who did
            what. Each event is a mark on a line, what happened, when and who, and the commands the application allows.
          </React.Fragment>
        )}
        imports={tsx`
          import { Timeline } from '@proedis/ui/data/timeline';
          import type { TimelineOrientation } from '@proedis/ui/data/timeline';
        `}
      />

      <PageBody>
        <Example of={states} />

        <Section
          title={'Events, not data'}
          lead={(
            <React.Fragment>
              The timeline knows no API. The events arrive as children, in the order they are read, the most recent
              first by convention: it sorts nothing. Each date is formatted by the caller and placed in a{' '}
              <InlineCode>Timeline.Time</InlineCode>, a <InlineCode>{'<time>'}</InlineCode> whose{' '}
              <InlineCode>dateTime</InlineCode> stays machine readable.
            </React.Fragment>
          )}
        >
          <CodeBlock
            snippet={tsx`
              <Timeline aria-label={'States of FT-234-KL'}>
                <Timeline.Event icon={<Truck />} color={'#10B981'} current actions={<IconButton label={'Edit'} icon={<Pencil />} />}>
                  <Timeline.Title>In service</Timeline.Title>
                  <Timeline.Meta>
                    <Timeline.Time dateTime={'2026-12-09'}>Since 9 Dec 2026</Timeline.Time>
                  </Timeline.Meta>
                </Timeline.Event>
                <Timeline.Event icon={<Wrench />} color={'#F59E0B'}>
                  <Timeline.Title>Under repair</Timeline.Title>
                  <Timeline.Meta>
                    <Timeline.Time dateTime={'2026-11-28'}>28 Nov – 8 Dec 2026</Timeline.Time>
                  </Timeline.Meta>
                  <Timeline.Description>Hydraulic arm replaced.</Timeline.Description>
                </Timeline.Event>
              </Timeline>
            `}
          />
          <Prose>
            <p>
              The mark is an <InlineCode>IconBox</InlineCode> drawn from <InlineCode>icon</InlineCode>,{' '}
              <InlineCode>tone</InlineCode> and <InlineCode>color</InlineCode> (a hex saved on a state, which wins over
              the tone), or a dot when there is no icon. <InlineCode>current</InlineCode> fills the mark of the event that
              holds now and sets <InlineCode>aria-current</InlineCode>.
            </p>
          </Prose>
          <Callout title={'The commands are the caller’s'}>
            <InlineCode>actions</InlineCode> takes the buttons or the menu of an event, at the end of its first line, and
            only the ones a person may use: the permissions are the application’s to read. Above, the first state of the
            vehicle cannot be removed, since the record would have a state no step explains.
          </Callout>
        </Section>

        <Section
          title={'Across'}
          lead={(
            <React.Fragment>
              <InlineCode>orientation={'{\'horizontal\'}'}</InlineCode> lays the events side by side on a line across the
              top. A few share the row, never narrower than 12rem each; more than fit, and the timeline scrolls. On a
              phone, switch back to <InlineCode>vertical</InlineCode> with <InlineCode>useIsMobile</InlineCode>.
            </React.Fragment>
          )}
        >
          <Example of={horizontal} resizable />
        </Section>

        <Section
          title={'Long timelines'}
          lead={(
            <React.Fragment>
              <InlineCode>collapsible</InlineCode> folds a timeline of four events or more to its first and its last, with a
              button between them that shows the rest at once and, open, stays in its place to fold them again. Its texts are{' '}
              <InlineCode>expandLabel</InlineCode> and <InlineCode>collapseLabel</InlineCode>, functions of how many events
              it shows or hides, which the type asks for with <InlineCode>collapsible</InlineCode>.{' '}
              <InlineCode>expanded</InlineCode> and <InlineCode>onExpandedChange</InlineCode> take the state over, to keep
              it open from the address.
            </React.Fragment>
          )}
        >
          <Example of={collapsed} />
          <Callout tone={'warning'} title={'It counts its direct children'}>
            Events from a <InlineCode>.map()</InlineCode> count one by one; a <InlineCode>Fragment</InlineCode> around
            several counts as one, and folds whole.
          </Callout>
        </Section>

        <Section
          title={'A mark of your own'}
          lead={(
            <React.Fragment>
              <InlineCode>marker</InlineCode> replaces the mark whole: the avatar of a person on a log of activity, or the
              mark an application already draws for an entity. Give it the side of a small box,{' '}
              <InlineCode>size-8</InlineCode>, and the line stays straight.
            </React.Fragment>
          )}
        >
          <Example of={marker} />
        </Section>

        <Section
          title={'Loading and empty'}
          lead={(
            <React.Fragment>
              <InlineCode>loading</InlineCode> draws three events of skeleton in a status region, announced with{' '}
              <InlineCode>loadingLabel</InlineCode>, which the type asks for. <InlineCode>empty</InlineCode> stands in place
              of a timeline with no event, most often an <InlineCode>EmptyState</InlineCode>.
            </React.Fragment>
          )}
        >
          <Example of={statesLoading} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The timeline is an ordered list, <InlineCode>{'<ol>'}</InlineCode>, so a screen reader announces how many
              events it holds; it has a name, <InlineCode>aria-label</InlineCode> or{' '}
              <InlineCode>aria-labelledby</InlineCode>, and the type asks for one. Each event is a{' '}
              <InlineCode>{'<li>'}</InlineCode>, the one that holds now with <InlineCode>aria-current</InlineCode>. The
              marks and the line are drawn, never read: what they say is in the title.
            </p>
            <p>
              The button of a collapsible timeline stands in the list as an item of its own, after the first event, with{' '}
              <InlineCode>aria-expanded</InlineCode> and <InlineCode>aria-controls</InlineCode> on the list. It stays in its
              place, open or folded, so the focus stays on it and the events it showed follow it in the order of reading.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={collapsed}
            rows={[
              { slot: 'timeline', part: 'The list, an <ol>', attributes: [ 'data-orientation', 'data-collapsed', 'data-loading' ] },
              { slot: 'timeline-event', part: 'An event, a <li>', attributes: [ 'data-tone', 'data-color', 'data-current' ] },
              { slot: 'timeline-rail', part: 'The mark and the line to the next event' },
              { slot: 'timeline-marker', part: 'The box of the mark' },
              { slot: 'timeline-connector', part: 'The line, none after the last event' },
              { slot: 'timeline-body', part: 'The text and the commands of an event' },
              { slot: 'timeline-content', part: 'The text' },
              { slot: 'timeline-actions', part: 'The commands' },
              { slot: 'timeline-title', part: 'What happened' },
              { slot: 'timeline-meta', part: 'When, and who' },
              { slot: 'timeline-time', part: 'The <time>' },
              { slot: 'timeline-description', part: 'The notes' },
              { slot: 'timeline-fold', part: 'The fold of a collapsible timeline, a <li>', attributes: [ 'data-expanded' ] },
              { slot: 'timeline-fold-toggle', part: 'The button that shows or hides the events' },
              { slot: 'timeline-skeleton', part: 'An event of skeleton, while loading (the loading and empty example)' },
              { slot: 'timeline-skeleton-content', part: 'The lines of an event of skeleton (the loading and empty example)' },
              { slot: 'timeline-empty', part: 'What stands in place of no event (the loading and empty example)' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'Timeline'} id={'api-timeline'}>
            <PropsTable props={timelineProps} rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<ol>'}</InlineCode>.</React.Fragment>} />
          </SubSection>
          <SubSection title={'Timeline.Event'} id={'api-timeline-event'}>
            <PropsTable props={eventProps} rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<li>'}</InlineCode>.</React.Fragment>} />
          </SubSection>
          <SubSection title={'Timeline.Title'} id={'api-timeline-title'}>
            <PropsTable props={titleProps} />
          </SubSection>
          <SubSection title={'Timeline.Meta'} id={'api-timeline-meta'}>
            <PropsTable props={metaProps} />
          </SubSection>
          <SubSection title={'Timeline.Time'} id={'api-timeline-time'}>
            <PropsTable props={timeProps} rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<time>'}</InlineCode>.</React.Fragment>} />
          </SubSection>
          <SubSection title={'Timeline.Description'} id={'api-timeline-description'}>
            <PropsTable props={descriptionProps} />
          </SubSection>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'A history read in order'}>
              The steps of a state, the life of a report: few events, each with a when and a who, read from the latest.
            </Guidance>
            <Guidance kind={'dont'} title={'Records to search'}>
              Hundreds of rows to filter, sort and page: that is a table or a list of data-views, not a timeline.
            </Guidance>
            <Guidance kind={'do'} title={'Across for a few steps'}>
              A progression of four or five steps on a wide screen, the oldest on the left.
            </Guidance>
            <Guidance kind={'dont'} title={'A plan of days'}>
              Periods of many resources on many days: a calendar by rows, not events on a line.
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

export const Route = createFileRoute('/ui/data/timeline')({
  component: TimelinePage
});
