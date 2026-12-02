import * as React from 'react';

import { Link } from '@tanstack/react-router';

import { cn } from '@proedis/ui/core';
import { Badge } from '@proedis/ui/display/badge';
import { Stack } from '@proedis/ui/layout';

import type { NavItem } from '@/nav';


/* --------
 * Component
 * -------- */

/** A component of the catalog: a link when its page is written, a grey card when it is not yet */
export function CatalogCard(props: { item: NavItem }): React.ReactNode {
  const { item } = props;
  const Icon = item.icon;

  const content = (
    <React.Fragment>
      <Stack direction={'horizontal'} align={'center'} gap={2}>
        <Icon aria-hidden className={'size-4 shrink-0 text-muted-foreground group-hover:text-primary'} />
        <span className={'font-semibold text-foreground'}>{item.title}</span>
        {!item.ready && <Badge size={'sm'} fill={'soft'} tone={'muted'} className={'ms-auto'}>Soon</Badge>}
      </Stack>
      <p className={'text-sm/6 text-muted-foreground'}>{item.description}</p>
    </React.Fragment>
  );

  const classes = 'group h-full rounded-xl border border-border p-4';

  if (!item.ready) {
    return <Stack gap={1.5} className={cn(classes, 'opacity-70')}>{content}</Stack>;
  }

  return (
    <Stack
      as={Link}
      to={item.to as never}
      gap={1.5}
      className={cn(classes, 'outline-none transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:border-primary')}
    >
      {content}
    </Stack>
  );
}
