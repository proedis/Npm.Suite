import * as React from 'react';

import { createFileRoute, Outlet } from '@tanstack/react-router';

import { DocsLayout } from '@/docs/DocsLayout';
import { GUIDES_NAV } from '@/nav';


/* --------
 * Route
 * -------- */

/** The section of the guides: its rail, its page and its outline, around every page under /guides */
function GuidesSection(): React.ReactNode {
  return (
    <DocsLayout nav={GUIDES_NAV}>
      <Outlet />
    </DocsLayout>
  );
}

export const Route = createFileRoute('/guides')({
  component: GuidesSection
});
