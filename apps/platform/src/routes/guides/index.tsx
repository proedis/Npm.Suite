import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { DocTable } from '@/docs/Tables';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/guides');

const LINK = 'font-medium text-primary hover:underline';


/* --------
 * Helpers
 * -------- */

/** The page of a package on npm, where its README is the documentation */
function Npm(props: { name: string }): React.ReactNode {
  const { name } = props;

  return <a href={`https://www.npmjs.com/package/${name}`} target={'_blank'} rel={'noreferrer'} className={LINK}>README</a>;
}


/* --------
 * Page
 * -------- */

function PackagesPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            Every package <InlineCode>@proedis/suite</InlineCode> publishes, in the folder it lives in. The interface has
            a section of this site per package; the others are documented by their README, one shape for all of them.
          </React.Fragment>
        )}
      />

      <PageBody>
        <Section title={'Core'} lead={'packages/core: no React, the leaves of the graph.'}>
          <DocTable
            head={[ 'Package', 'What it is for', 'Documented' ]}
            rows={[
              [ <InlineCode key={'n'}>@proedis/types</InlineCode>, 'The shared primitives: Nullable, AnyObject, DeepPartial, the path types', <Npm key={'d'} name={'@proedis/types'} /> ],
              [ <InlineCode key={'n'}>@proedis/utils</InlineCode>, 'Guard, AugmentedMap, Deferred, will, sorter, hashing, deep access, one subpath per module', <Npm key={'d'} name={'@proedis/utils'} /> ],
              [ <InlineCode key={'n'}>@proedis/formatters</InlineCode>, 'Durations, numbers and plurals, by locale', <Npm key={'d'} name={'@proedis/formatters'} /> ],
              [ <InlineCode key={'n'}>@proedis/modeler</InlineCode>, 'The base of a model on class-transformer, and its decorators', <Npm key={'d'} name={'@proedis/modeler'} /> ],
              [ <InlineCode key={'n'}>@proedis/client</InlineCode>, 'The authenticated HTTP client over fetch', <Npm key={'d'} name={'@proedis/client'} /> ],
              [ <InlineCode key={'n'}>@proedis/zod</InlineCode>, 'A schema read as the descriptor of a field: label, requiredness, bounds', <Npm key={'d'} name={'@proedis/zod'} /> ]
            ]}
          />
        </Section>

        <Section title={'React'} lead={'packages/react: hooks, the client in React, the queries.'}>
          <DocTable
            head={[ 'Package', 'What it is for', 'Documented' ]}
            rows={[
              [ <InlineCode key={'n'}>@proedis/react</InlineCode>, 'Hooks and helpers that know nothing of the interface: contexts, media queries, refs', <Npm key={'d'} name={'@proedis/react'} /> ],
              [ <InlineCode key={'n'}>@proedis/react-client</InlineCode>, 'The client in React: its provider, its state, its storage and its tokens', <Npm key={'d'} name={'@proedis/react-client'} /> ],
              [ <InlineCode key={'n'}>@proedis/react-query</InlineCode>, 'Everything through TanStack Query: the query hooks, the boundary, the search, the invalidation', <Npm key={'d'} name={'@proedis/react-query'} /> ],
              [ <InlineCode key={'n'}>@proedis/react-native-client</InlineCode>, 'The storage of the client on AsyncStorage', <Npm key={'d'} name={'@proedis/react-native-client'} /> ]
            ]}
          />
        </Section>

        <Section title={'Interface'} lead={'packages/ui: the components, a section of this site each.'}>
          <DocTable
            head={[ 'Package', 'What it is for', 'Documented' ]}
            rows={[
              [ <InlineCode key={'n'}>@proedis/ui</InlineCode>, 'The interface layer: layout, primitives, components with behaviour, the stylesheet', <Link key={'d'} to={'/ui'} className={LINK}>Proedis UI</Link> ],
              [ <InlineCode key={'n'}>@proedis/form</InlineCode>, 'react-hook-form and Zod bound to the fields of ui', <Link key={'d'} to={'/ui/form-binding/bound-form'} className={LINK}>Form binding</Link> ],
              [ <InlineCode key={'n'}>@proedis/dates</InlineCode>, 'The date and time controls', <Link key={'d'} to={'/dates'} className={LINK}>Proedis Dates</Link> ],
              [ <InlineCode key={'n'}>@proedis/data-views</InlineCode>, 'The table and its engine, the lists, the views fed by a query, the filters', <Link key={'d'} to={'/data-views'} className={LINK}>Proedis Data views</Link> ]
            ]}
          />
        </Section>

        <Section title={'Tooling'} lead={'packages/tooling: configuration, generators, documentation for agents.'}>
          <DocTable
            head={[ 'Package', 'What it is for', 'Documented' ]}
            rows={[
              [ <InlineCode key={'n'}>@proedis/tsconfig</InlineCode>, 'The presets of TypeScript: base, web, react, react-native', <Npm key={'d'} name={'@proedis/tsconfig'} /> ],
              [ <InlineCode key={'n'}>eslint-config-proedis</InlineCode>, 'The flat config of ESLint 9, every plugin included', <Npm key={'d'} name={'eslint-config-proedis'} /> ],
              [ <InlineCode key={'n'}>@proedis/cli</InlineCode>, 'proedis scaffold: enums, models and hooks from an Orbit API', <Npm key={'d'} name={'@proedis/cli'} /> ],
              [ <InlineCode key={'n'}>@proedis/mcp</InlineCode>, 'This site for a coding agent, over MCP, matched to the versions a project installs', <Link key={'d'} to={'/ui/ai'} className={LINK}>AI and agents</Link> ]
            ]}
          />
          <Prose>
            <p>
              Every README follows one skeleton: what is in the box, the installation and why each peer, a quick start,
              the API, a table per major under &ldquo;Migrating to&rdquo;, the compatibility. A move that spans packages
              has a guide here: <Link to={'/guides/upgrade-ui-3'} className={LINK}>Upgrading to ui 3.0</Link>.
            </p>
          </Prose>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/guides/')({
  component: PackagesPage
});
