import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import chosenLabelsProps from 'virtual:ui-props/ModalSelectorChosenLabels';
import labelsProps from 'virtual:ui-props/ModalSelectorLabels';
import unavailableProps from 'virtual:ui-props/ModalSelectorUnavailable';
import commonProps from 'virtual:ui-props/StrictModalSelectorCommonProps';
import multipleProps from 'virtual:ui-props/StrictMultipleModalSelectorProps';
import singleProps from 'virtual:ui-props/StrictSingleModalSelectorProps';

import { CodeBlock } from '@/docs/CodeBlock';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import labels from '@/examples/data-views/modal-selector/labels.tsx?source';
import multiple from '@/examples/data-views/modal-selector/multiple.tsx?example';
import server from '@/examples/data-views/modal-selector/server.tsx?example';
import single from '@/examples/data-views/modal-selector/single.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/data-views/modal-selector');


/* --------
 * Page
 * -------- */

function ModalSelectorPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The choice of one row or of many from a table in a dialog: a <InlineCode>Dialog</InlineCode> of ui with
            a <InlineCode>DataTable</InlineCode> in its body, in memory or from a server, the value being the rows
            themselves.
          </React.Fragment>
        )}
        imports={tsx`
          import { ModalSelector } from '@proedis/data-views/modal-selector';

          import type { ModalSelectorLabels, ModalSelectorUnavailable } from '@proedis/data-views/modal-selector';
        `}
      />

      <PageBody>
        <Example of={multiple} />

        <Section title={'The choice'} lead={'A draft of rows, started again at every opening, confirmed as rows.'}>
          <Prose>
            <p>
              <InlineCode>multiple</InlineCode> puts a box on every row and one in the header for the page, and a press
              anywhere else on a row ticks or unticks it as its box does. The choice
              is a draft kept by the selector, by <InlineCode>rowKey</InlineCode>: a row chosen on a page stays chosen
              while another page or another search is on screen, and the footer counts it
              (<InlineCode>labels.selected</InlineCode>). The bar of the choice of the table is not drawn, the footer
              does its job. <InlineCode>onConfirm</InlineCode> receives the rows, in the order they were chosen; the
              button is out of reach while none is.
            </p>
            <p>
              Every opening starts again from <InlineCode>value</InlineCode>, the first page and no search. A draft
              that differs from the value asks before the dialog closes, with the texts of{' '}
              <InlineCode>discard</InlineCode>, required with <InlineCode>multiple</InlineCode>.{' '}
              <InlineCode>labels.chosen</InlineCode> adds a button that shows the rows chosen alone, in memory, the
              search still working on them; it turns itself off when the choice empties.
            </p>
            <p>
              Everything else is <InlineCode>DataTable</InlineCode>&apos;s, from the words of{' '}
              <InlineCode>labels.table</InlineCode>: the search, the count, the pages, the order of a sortable header,
              the filters, the cards of a narrow screen, the bars of a first load, the error with its retry.
            </p>
          </Prose>
          <CodeBlock snippet={labels} title={labels.file} maxHeight={420} />
        </Section>

        <Section title={'One row'} lead={'Without multiple, a press on a row chooses it.'}>
          <Example of={single} />
          <Prose>
            <p>
              No boxes: the first value of every row is its trigger, so a press anywhere on the row, or Enter on its
              value, chooses it, and the row stays marked. <InlineCode>value</InlineCode> is a row or{' '}
              <InlineCode>null</InlineCode>, <InlineCode>onConfirm</InlineCode> receives the row. Nothing asks before
              closing: one choice lost costs a press.
            </p>
          </Prose>
        </Section>

        <Section title={'From a server'} lead={'The request is the caller’s, the choice the selector’s.'}>
          <Example of={server} />
          <Prose>
            <p>
              <InlineCode>mode=&quot;server&quot;</InlineCode> takes <InlineCode>total</InlineCode>,{' '}
              <InlineCode>state</InlineCode> and <InlineCode>onStateChange</InlineCode>, as a table on a server does,
              and the rows of the page. The caller hears of the page, the order, the search and the filters, never of
              the choice: the state it receives keeps its own <InlineCode>selection</InlineCode>. A key chosen takes
              its row from the page on screen, so the draft holds rows the server will not send again. Showing the
              rows chosen alone asks nothing of the server.
            </p>
          </Prose>
        </Section>

        <Section title={'Rows that cannot be chosen'} lead={'Out of the choice, and saying why.'}>
          <Prose>
            <p>
              <InlineCode>unavailable</InlineCode> returns a <InlineCode>note</InlineCode> and a{' '}
              <InlineCode>reason</InlineCode> for a row that cannot be chosen: the types already on the service, in the
              first example. The row is disabled, its box out of reach, and the note is a quiet badge after its first
              value; a screen reader hears the reason instead. The first column is wrapped, the caller&apos;s array left
              as it is; a cell drawn as an item takes the note at its end. A row of <InlineCode>value</InlineCode> is
              never unavailable: it was given, and can be left.
            </p>
          </Prose>
        </Section>

        <Section title={'Confirmation'} lead={'A promise, waited for under the veil of the dialog.'}>
          <Prose>
            <p>
              <InlineCode>onConfirm</InlineCode> may return a promise. The dialog waits under its veil, with{' '}
              <InlineCode>labels.dialog.busySubmit</InlineCode>, and nothing closes it meanwhile; resolved, it closes.
              Rejected, it stays open on the draft and shows <InlineCode>labels.confirmError</InlineCode> at the top of
              its body, which takes the focus. Anything else closes at once.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <DocTable
            head={[ 'Part', 'What it gives' ]}
            rows={[
              [ 'The dialog', 'what Dialog gives: a modal named by its title, the focus held inside, Esc going through the discard prompt' ],
              [ 'The first focus', 'the search of the table, when labels.table.search is given' ],
              [ 'The boxes', 'a name for each, from labels.selection and rowName' ],
              [ 'The count', 'read out when it changes (aria-live polite)' ],
              [ 'A row that cannot be chosen', 'disabled; the badge hidden, its reason read in its place' ],
              [ 'One row', 'the first value a button; the row chosen marked, not only by its colour' ]
            ]}
          />
        </Section>

        <Section title={'Slots and data attributes'} lead={'Every part a stylesheet can reach, and what each one reports.'}>
          <SlotsInspector of={multiple}
            rows={[
              { slot: 'modal-selector', part: 'The body of the dialog, around the table', attributes: [ 'data-mode', 'data-chosen-only' ] },
              { slot: 'modal-selector-summary', part: 'The start of the footer: the count and the button of the rows chosen' },
              { slot: 'modal-selector-count', part: 'The count of the rows chosen, in the footer' },
              { slot: 'modal-selector-show-chosen', part: 'The button that shows the rows chosen alone' },
              { slot: 'modal-selector-confirm', part: 'The button that confirms' },
              { slot: 'modal-selector-noted', part: 'The first value of a row that cannot be chosen, with its note' },
              { slot: 'modal-selector-value', part: 'That value, which truncates before the note' },
              { slot: 'modal-selector-note', part: 'The note of a row that cannot be chosen' },
              { slot: 'modal-selector-reason', part: 'Its reason, read by assistive technology alone' }
            ]}
          />
          <Prose>
            <p>
              Around and inside, the parts keep their slots: those of <InlineCode>dialog</InlineCode> and of{' '}
              <InlineCode>data-table</InlineCode>, with its <InlineCode>table</InlineCode> and{' '}
              <InlineCode>pagination</InlineCode>. The selector reads no variable of the theme of its own: the dialog
              and the table are tuned on their pages.
            </p>
          </Prose>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'An action that adds records from a long list'}>
              &ldquo;Add vehicle types&rdquo; on a service, &ldquo;Choose the rounds&rdquo; to merge: a list to search
              and page, opened from a button, confirmed once.
            </Guidance>
            <Guidance kind={'dont'} title={'A field of a form with a dozen options'}>
              A short list is a <InlineCode>Select</InlineCode> or a <InlineCode>MultiSelect</InlineCode>, in the form,
              with no dialog to open and close.
            </Guidance>
            <Guidance kind={'do'} title={'Say why a row cannot be chosen'}>
              A short note, &ldquo;Already there&rdquo;, and its reason for a screen reader: the row stays in the list,
              where it is looked for.
            </Guidance>
            <Guidance kind={'dont'} title={'Hide the rows already there'}>
              A type missing from the list reads as a type that does not exist, and is looked for again.
            </Guidance>
          </GuidanceGrid>
        </Section>

        <Section title={'API'}>
          <SubSection title={'ModalSelector'} id={'api-modal-selector'}>
            <PropsTable props={commonProps} />
            <Prose>
              <p>
                <InlineCode>size</InlineCode> defaults to <InlineCode>lg</InlineCode>. With{' '}
                <InlineCode>mode=&quot;server&quot;</InlineCode>, <InlineCode>total</InlineCode>,{' '}
                <InlineCode>state</InlineCode> and <InlineCode>onStateChange</InlineCode> are required, as on a table.
              </p>
            </Prose>
          </SubSection>
          <SubSection title={'One row'} id={'api-modal-selector-single'}>
            <PropsTable props={singleProps} />
          </SubSection>
          <SubSection title={'Many rows'} id={'api-modal-selector-multiple'}>
            <PropsTable props={multipleProps} />
          </SubSection>
          <SubSection title={'ModalSelectorLabels'} id={'api-modal-selector-labels'}>
            <PropsTable props={labelsProps} />
          </SubSection>
          <SubSection title={'ModalSelectorChosenLabels'} id={'api-modal-selector-chosen-labels'}>
            <PropsTable props={chosenLabelsProps} />
          </SubSection>
          <SubSection title={'ModalSelectorUnavailable'} id={'api-modal-selector-unavailable'}>
            <PropsTable props={unavailableProps} />
          </SubSection>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/data-views/modal-selector')({
  component: ModalSelectorPage
});
