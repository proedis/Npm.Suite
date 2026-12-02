import * as React from 'react';

import { createFileRoute, Outlet } from '@tanstack/react-router';

import { DocsLayout } from '@/docs/DocsLayout';
import { DATA_VIEWS_NAV } from '@/nav';


/* --------
 * Route
 * -------- */

/** The section of Proedis Data views: its rail, its page and its outline, around every page under /data-views */
function DataViewsSection(): React.ReactNode {
  return (
    <DocsLayout nav={DATA_VIEWS_NAV}>
      <Outlet />
    </DocsLayout>
  );
}

export const Route = createFileRoute('/data-views')({
  component: DataViewsSection
});
