import * as React from 'react';

import { MessagesSquare } from 'lucide-react';

import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { Thread } from '@proedis/ui/data/thread';
import { EmptyState } from '@proedis/ui/feedback/empty-state';
import { Stack } from '@proedis/ui/layout';

import labels from './labels';
import { MESSAGES } from './people';


type State = 'loading' | 'empty' | 'read';


export default function Example(): React.ReactNode {
  const [ state, setState ] = React.useState<State>('loading');

  return (
    <Stack gap={'lg'} className={'w-full max-w-2xl'}>
      <SegmentedControl aria-label={'State of the thread'} value={state} onValueChange={(value) => setState(value as State)}>
        <SegmentedControl.Item value={'loading'}>Loading</SegmentedControl.Item>
        <SegmentedControl.Item value={'empty'}>No messages</SegmentedControl.Item>
        <SegmentedControl.Item value={'read'}>Read only</SegmentedControl.Item>
      </SegmentedControl>

      <Thread
        aria-label={'Comments'}
        messages={state === 'read' ? MESSAGES : []}
        loading={state === 'loading'}
        loadingLabel={'Loading the comments'}
        empty={(
          <EmptyState>
            <EmptyState.Icon><MessagesSquare /></EmptyState.Icon>
            <EmptyState.Title>No comments yet</EmptyState.Title>
            <EmptyState.Description>The first one is yours.</EmptyState.Description>
          </EmptyState>
        )}
        onOpenAttachment={() => undefined}
        onDownloadAttachment={() => undefined}
        labels={labels}
      />
    </Stack>
  );
}
