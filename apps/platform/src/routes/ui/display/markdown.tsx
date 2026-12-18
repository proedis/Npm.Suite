import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import markdownProps from 'virtual:ui-props/StrictMarkdownProps';
import themeDoc from 'virtual:ui-theme/display/markdown';
import { Callout } from '@/docs/Callout';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { refineProps } from '@/docs/refineProps';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/display/markdown/basic.tsx?example';
import github from '@/examples/display/markdown/github.tsx?example';
import mentions from '@/examples/display/markdown/mentions.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/display/markdown');

/** A name whose words hold a bracket: one mention all the same */
const TOKEN_WITH_BRACKETS = "mentionToken('Anna (HR)')";

const PROPS = refineProps(markdownProps, {
  size    : { default: 'md' },
  mentions: { default: 'false' }
});


/* --------
 * Page
 * -------- */

function MarkdownPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A text written in Markdown, drawn in the look of the package: a message of a thread, a note, the
            description of a record. With the mentions of a thread, if asked.
          </React.Fragment>
        )}
        imports={tsx`
          import { Markdown, mentionToken } from '@proedis/ui/display/markdown';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'The extensions of GitHub'}
          lead={(
            <React.Fragment>
              Tables, task lists, strikethrough and bare links are on, with quotes, images and code. A task is a box
              that cannot change: the text says what was done, it is not a form. <InlineCode>size</InlineCode> is{' '}
              <InlineCode>md</InlineCode> for a page and <InlineCode>sm</InlineCode> for a message, and the headings
              follow it: at <InlineCode>sm</InlineCode> the first two are a step above the text and the others its size,
              the weight alone telling them apart, so a message never holds a heading larger than the page around it.
            </React.Fragment>
          )}
        >
          <Example of={github} />
          <Prose>
            <p>
              Footnotes stay text. Left to the parser, <InlineCode>[^1]</InlineCode> would become a section at the end
              of the text, with a heading and a link back named in English and ids that repeat in every message of a
              thread. Here the call is drawn as its marker, <InlineCode>[1]</InlineCode>, and the definition stays where
              it was written, a paragraph opened by the same marker: nothing of the text is lost, no word is added and
              no id is written.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Mentions'}
          lead={(
            <React.Fragment>
              A mention is <InlineCode>@</InlineCode> and a name whose words are joined by the word joiner, an
              invisible character that is not a space, so the name stays one token for the text and for the server.{' '}
              <InlineCode>mentionToken(name)</InlineCode> writes it; <InlineCode>mentions</InlineCode> draws it in the
              primary colour, the joiner shown as a space. Anywhere but in code and in the text of a link; an email
              address is not a mention. A word of a name may hold any character but a space and an{' '}
              <InlineCode>@</InlineCode>, so <InlineCode>{TOKEN_WITH_BRACKETS}</InlineCode> is one mention, while
              the comma, the full stop or the bracket after a name is left to the sentence.
            </React.Fragment>
          )}
        >
          <Example of={mentions} />
          <Callout>
            The token is the mention as the backend stores it, so a message written by another client reads the same
            here. Who a mention points at is not in the text: the composer of a thread keeps the ids beside it, read by
            the same pattern that draws them.
          </Callout>
        </Section>

        <Section title={'Safety'}>
          <Prose>
            <p>
              HTML in the text is shown as text, never run, and an address that would run code
              (<InlineCode>javascript:</InlineCode>) is dropped, its text kept. A link to the web opens in a new tab,
              without the page that opened it (<InlineCode>noopener noreferrer</InlineCode>); a path,{' '}
              <InlineCode>mailto:</InlineCode> and <InlineCode>tel:</InlineCode> stay in the tab. An image loads when it
              comes into view.
            </p>
          </Prose>
        </Section>

        <Section title={'Rendering'}>
          <Prose>
            <p>
              Static: no state, no effect, so a Server Component renders it, and a long text is parsed where it is
              rendered. <InlineCode>react-markdown</InlineCode> and <InlineCode>remark-gfm</InlineCode> are optional
              peers of the package, which only this subpath and Thread bring.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={github}
            rows={[
              { slot: 'markdown', part: 'The root', attributes: [ 'data-size', 'data-mentions' ] },
              { slot: 'markdown-paragraph', part: 'A paragraph' },
              { slot: 'markdown-heading', part: 'A heading', attributes: [ 'data-level' ] },
              { slot: 'markdown-link', part: 'A link, or the text of a dropped one', attributes: [ 'data-external', 'data-dropped' ] },
              { slot: 'markdown-strong', part: 'A bold run' },
              { slot: 'markdown-emphasis', part: 'An italic run' },
              { slot: 'markdown-strikethrough', part: 'A struck run' },
              { slot: 'markdown-list', part: 'A list', attributes: [ 'data-ordered', 'data-tasks' ] },
              { slot: 'markdown-list-item', part: 'An item of a list', attributes: [ 'data-task' ] },
              { slot: 'markdown-task', part: 'The box of a task', attributes: [ 'data-checked' ] },
              { slot: 'markdown-quote', part: 'A quote' },
              { slot: 'markdown-code', part: 'Code, in a line or in a block' },
              { slot: 'markdown-code-block', part: 'A block of code' },
              { slot: 'markdown-rule', part: 'A rule, a Divider' },
              { slot: 'markdown-image', part: 'An image' },
              { slot: 'markdown-table-scroller', part: 'The box a wide table scrolls in' },
              { slot: 'markdown-table', part: 'A table' },
              { slot: 'markdown-table-cell', part: 'A cell, or a header', attributes: [ 'data-head' ] },
              { slot: 'markdown-mention', part: 'A mention, with mentions on' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={PROPS} rest={'Every other prop goes to the root div.'} />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Show what people wrote'}>
              Messages, notes, descriptions: text a person wrote and wants to format.
            </Guidance>
            <Guidance kind={'dont'} title={'Build an interface with it'}>
              A heading, a list or a table of the application is a component. Markdown is for content.
            </Guidance>
            <Guidance kind={'do'} title={'Write mentions with mentionToken'}>
              The joiner is what makes a name of two words one mention: a space would end it at the first word.
            </Guidance>
            <Guidance kind={'dont'} title={'Turn mentions on for any text'}>
              Off, an <InlineCode>@</InlineCode> is text. On, any word after one is coloured: keep it to the texts of a
              thread.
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

export const Route = createFileRoute('/ui/display/markdown')({
  component: MarkdownPage
});
