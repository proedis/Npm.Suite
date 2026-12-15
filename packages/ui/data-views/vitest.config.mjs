import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';


/* --------
 * Constants Definition
 * -------- */

const HERE = path.dirname(fileURLToPath(import.meta.url));


/* --------
 * Config
 * -------- */

/**
 * The tests of the engine, in jsdom. The subpaths of ui and dates resolve to their source, as the
 * paths of tsconfig.json do: the source manifests declare no subpath.
 */
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@proedis\/ui\/(.*)$/, replacement: path.join(HERE, '../ui/src/$1') },
      { find: /^@proedis\/dates\/(.*)$/, replacement: path.join(HERE, '../dates/src/$1') },
      { find: /^@proedis\/react-query\/(.*)$/, replacement: path.join(HERE, '../../react/react-query/src/$1') }
    ]
  },
  test: {
    environment: 'jsdom',
    include    : [ 'src/**/*.test.{ts,tsx}' ]
  }
});
