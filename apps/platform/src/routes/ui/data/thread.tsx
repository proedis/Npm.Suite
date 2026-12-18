import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import labelsProps from 'virtual:ui-props/ThreadLabels';
import messageProps from 'virtual:ui-props/ThreadMessage';
import threadProps from 'virtual:ui-props/StrictThreadProps';
import themeDoc from 'virtual:ui-theme/data/thread';
import { Callout } from '@/docs/Callout';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { refineProps } from '@/docs/refineProps';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/thread/basic.tsx?example';
import newestFirst from '@/examples/data/thread/newest-first.tsx?example';
import states from '@/examples/data/thread/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/thread');

const PROPS = refineProps(threadProps, {
  composer  : { default: 'bottom' },
  canReply  : { default: 'true' },
  allowFiles: { default: 'false' },
  disabled  : { default: 'false' }
});

const LINK = 'font-medium text-foreground underline underline-offset-2';


/* --------
 * Page
 * -------- */

function ThreadPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The messages of a record, written by the people who work on it, with the composer that adds one: days,
            groups by author, replies, mentions, files, and changes in place.
          </React.Fragment>
        )}
        imports={tsx`
          import { Thread } from '@proedis/ui/data/thread';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Callout>
          Try it: type <InlineCode>@</InlineCode> to mention someone, Ctrl or Cmd and Enter to send, drop a file on the
          composer, hover a message of yours to change it. A message with the word “fail” is refused by the server of
          the example, and the text stays in the field.
        </Callout>

        <Section
          title={'Messages'}
          lead={(
            <React.Fragment>
              Each message is an author, an ISO instant, a text in Markdown and, if any, its attachments and its
              replies. The thread sorts them by <InlineCode>createdAt</InlineCode>, so the order they come in does not
              matter, and formats every date through the labels: the package has no library of dates.
            </React.Fragment>
          )}
        >
          <Prose>
            <p>
              The days are separated by their name. Within a day, the messages of one author fall under one head,
              their avatar, name and time, while they are close in time (30 minutes) and none of them carries files.
              The text is drawn by{' '}
              <Link to={'/ui/display/markdown'} className={LINK}>Markdown</Link>, with the mentions on. The replies hang
              one level under the message they answer, oldest first; a reply to a reply answers the same message.
            </p>
          </Prose>
        </Section>

        <Section
          title={'The newest first'}
          lead={(
            <React.Fragment>
              <InlineCode>{'composer={\'top\'}'}</InlineCode> puts the composer over the messages and reverses them, the
              newest first, for a page where the latest note matters most. Without <InlineCode>onSend</InlineCode> there is
              no composer: a thread to read. <InlineCode>canReply</InlineCode> takes the reply command away.
            </React.Fragment>
          )}
        >
          <Example of={newestFirst} />
        </Section>

        <Section
          title={'Loading, empty, read only'}
          lead={(
            <React.Fragment>
              <InlineCode>loading</InlineCode> draws three messages of skeleton and announces{' '}
              <InlineCode>loadingLabel</InlineCode>, which the type asks for with it; <InlineCode>empty</InlineCode> stands
              in for no message.
            </React.Fragment>
          )}
        >
          <Example of={states} />
        </Section>

        <Section title={'Sending'}>
          <Prose>
            <p>
              <InlineCode>onSend</InlineCode> receives the text as typed, the ids of the people it mentions (read from the
              text when it is sent, so a mention deleted is not counted), the files the limits accepted and the message
              answered. It returns a promise: while it is pending the composer waits; resolved, it empties; rejected, it
              keeps the text and the files and shows <InlineCode>labels.sendError</InlineCode>. Once the new message is
              among the <InlineCode>messages</InlineCode>, before or after the promise resolves, the thread brings it into
              view. <InlineCode>onEdit</InlineCode> works the same way for a change; <InlineCode>onDelete</InlineCode>{' '}
              only says which message, and the confirmation is the caller’s.
            </p>
          </Prose>
          <Callout tone={'warning'}>
            Scrolling is the caller’s: give the thread a box of its own height to scroll in, or let the page scroll. The
            older messages, the realtime updates and the upload of the files are the application’s too.
          </Callout>
        </Section>

        <Section title={'Mentions'}>
          <Prose>
            <p>
              With <InlineCode>people</InlineCode>, an <InlineCode>@</InlineCode> at the start of the text or after a space
              opens the people whose name holds what follows, accents and case aside, eight at most. The arrows move,
              Enter or Tab writes the token of <InlineCode>mentionToken</InlineCode>, Esc closes the list and leaves the
              text as it is. The field is a combobox while the list is open.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The thread is a region named by its type (<InlineCode>aria-label</InlineCode> or{' '}
              <InlineCode>aria-labelledby</InlineCode>), its messages a log, each day a section named by its heading. A
              message under the head of its group says its author and time to a screen reader. The commands of a message
              stand on its corner under the pointer and the focus, and always on a touch screen, each named by its
              tooltip. Esc in the list of a mention closes the list, not the dialog around the thread.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'thread', part: 'The root', attributes: [ 'data-composer', 'data-loading', 'data-disabled' ] },
              { slot: 'thread-list', part: 'The messages, a log' },
              { slot: 'thread-day', part: 'A day' },
              { slot: 'thread-day-separator', part: 'The name of a day between two rules' },
              { slot: 'thread-group', part: 'The messages of one author, under their head' },
              { slot: 'thread-message-head', part: 'Avatar aside, the name and the time' },
              { slot: 'thread-message-author', part: 'The name of the author' },
              { slot: 'thread-message-time', part: 'The time, the whole instant in its tooltip' },
              { slot: 'thread-message', part: 'A message', attributes: [ 'data-editing', 'data-edited' ] },
              { slot: 'thread-message-edited', part: 'The word of a changed message' },
              { slot: 'thread-message-actions', part: 'Reply, edit, delete' },
              { slot: 'thread-message-edit', part: 'The text being changed' },
              { slot: 'thread-message-edit-error', part: 'The line of a change not saved' },
              { slot: 'thread-replies', part: 'The replies of a message' },
              { slot: 'thread-reply', part: 'A reply' },
              { slot: 'attachment-list', part: 'The attachments of a message, an AttachmentList' },
              { slot: 'thread-skeleton', part: 'A message of skeleton, while loading (the third example)' },
              { slot: 'thread-empty', part: 'The node of no message (the third example)' },
              { slot: 'thread-composer', part: 'The composer', attributes: [ 'data-dragging', 'data-sending', 'data-disabled' ] },
              { slot: 'thread-composer-reply', part: 'The bar of the message answered' },
              { slot: 'thread-composer-field', part: 'The field and the list of a mention' },
              { slot: 'thread-composer-input', part: 'The field' },
              { slot: 'thread-mention-list', part: 'The people a mention can name' },
              { slot: 'thread-mention-option', part: 'A person', attributes: [ 'data-highlighted' ] },
              { slot: 'thread-composer-files', part: 'The files to send' },
              { slot: 'thread-composer-file', part: 'A file', attributes: [ 'data-rejected' ] },
              { slot: 'thread-composer-error', part: 'The line of a message not sent' },
              { slot: 'thread-composer-actions', part: 'The clip and the send button' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={PROPS} rest={'Every other prop goes to the section.'} />
          <SubSection title={'ThreadMessage'}>
            <PropsTable props={messageProps} />
          </SubSection>
          <SubSection title={'ThreadLabels'}>
            <PropsTable props={labelsProps} />
          </SubSection>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Let people change their own messages'}>
              <InlineCode>canEdit</InlineCode> and <InlineCode>canDelete</InlineCode> say which ones: usually the author’s.
            </Guidance>
            <Guidance kind={'dont'} title={'Delete without asking'}>
              <InlineCode>onDelete</InlineCode> only names the message: confirm in an AlertDialog first.
            </Guidance>
            <Guidance kind={'do'} title={'Format the dates the way the application does'}>
              Today and yesterday by name, the rest by day: the labels decide.
            </Guidance>
            <Guidance kind={'dont'} title={'Hold the messages in the thread'}>
              The list is the caller’s: the thread draws it, and asks for changes through promises.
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

export const Route = createFileRoute('/ui/data/thread')({
  component: ThreadPage
});
