import * as React from 'react';

import { createFileRoute, Outlet } from '@tanstack/react-router';

import { DocsLayout } from '@/docs/DocsLayout';
import { DATES_NAV } from '@/nav';


/* --------
 * Route
 * -------- */

/** The section of Proedis Dates: its rail, its page and its outline, around every page under /dates */
function DatesSection(): React.ReactNode {
  return (
    <DocsLayout nav={DATES_NAV}>
      <Outlet />
    </DocsLayout>
  );
}

export const Route = createFileRoute('/dates')({
  component: DatesSection
});
