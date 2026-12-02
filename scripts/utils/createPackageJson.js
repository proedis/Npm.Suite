const fs = require('node:fs');
const path = require('node:path');


/* --------
 * Peer dependencies resolution
 * -------- */

/**
 * Normalize the 'reflectPeerDependencies' metadata into a single internal shape.
 *
 * Two authoring forms are accepted.
 *
 * The legacy array form reflects the version pinned in a devDependencies pool, using a
 * 'root:' prefix to read the root package.json instead of the package's own one:
 *
 *   "reflectPeerDependencies": [ "root:react", "@proedis/client" ]
 *
 * The object form additionally allows the declared range to be stated explicitly, which
 * decouples the compatibility range published to consumers from the single version used
 * while developing. Reflecting the dev pin makes every published range as narrow as the
 * version that happens to be installed here, which is what produces unmet peer warnings
 * in consumer projects.
 *
 *   "reflectPeerDependencies": {
 *     "react":             { "from": "root", "range": ">=18.0.0 <20.0.0" },
 *     "class-transformer": { "from": "root" },
 *     "dayjs":             { "from": "root", "range": ">=1.11.0", "optional": true }
 *   }
 *
 * @param reflectPeerDependencies The raw metadata value
 * @return {{ name: string, from: 'root' | 'self', range: string | undefined, optional: boolean }[]}
 */
function normalizePeerDeclarations(reflectPeerDependencies) {
  /** Legacy array form: every entry reflects its pool, no explicit range */
  if (Array.isArray(reflectPeerDependencies)) {
    return reflectPeerDependencies.map((entry) => {
      const isFromRoot = entry.startsWith('root:');

      return {
        name    : isFromRoot ? entry.slice('root:'.length) : entry,
        from    : isFromRoot ? 'root' : 'self',
        range   : undefined,
        optional: false
      };
    });
  }

  /** Object form */
  return Object.entries(reflectPeerDependencies).map(([ name, declaration ]) => {
    /** A bare string value is shorthand for an explicit range */
    if (typeof declaration === 'string') {
      return { name, from: 'self', range: declaration, optional: false };
    }

    const from = declaration.from ?? 'self';

    if (from !== 'root' && from !== 'self') {
      throw new Error(`Invalid 'from' value '${from}' for peer dependency ${name}: expected 'root' or 'self'`);
    }

    return {
      name,
      from,
      range   : declaration.range,
      optional: declaration.optional === true
    };
  });
}


/**
 * Resolve the version range to publish for a single peer declaration.
 *
 * @param declaration A normalized peer declaration
 * @param pools {{ root: object, self: object }} The devDependencies pools to reflect from
 * @return {string} The range to write into peerDependencies
 */
function resolvePeerRange(declaration, pools) {
  /** An explicit range always wins and needs no pool lookup */
  if (declaration.range) {
    return declaration.range;
  }

  const pool = pools[declaration.from];
  const pinnedVersion = pool && pool[declaration.name];

  if (!pinnedVersion) {
    throw new Error(
      `Could not reflect dependency ${declaration.name} from ${declaration.from === 'root' ? 'root' : 'project'} `
      + 'package.json. Declare it in the matching devDependencies, or state an explicit '
      + '\'range\' in proedisMetadata.reflectPeerDependencies'
    );
  }

  /** Reflected pins are widened to a caret range when they carry no range operator */
  return /^[\^~><=]/.test(pinnedVersion) ? pinnedVersion : `^${pinnedVersion}`;
}


/* --------
 * Manifest Builder
 * -------- */

module.exports = function createPackageJson(packagePath, buildPath) {
  /**
   * The repository root, from this file rather than from the package: packages sit in a folder per
   * group (`packages/ui/form`), and a root derived from the package depth breaks the day that depth
   * changes, reading the wrong manifest for license, author and repository.
   */
  const rootPath = path.resolve(__dirname, '..', '..');
  const relativePath = path.relative(rootPath, packagePath).replace(/^\.\//, '');

  /** Get and Parse the package.json file */
  const {
    // Strip unnecessary data from package Json
    gitHead,
    scripts,
    devDependencies,
    workspaces,
    proedisMetadata = {},

    // Keep all other data
    ...pkgData
  } = JSON.parse(fs.readFileSync(path.resolve(packagePath, 'package.json'), 'utf-8'));

  /** Get and parse the root package.json to reflect peer dependencies from root */
  const {
    devDependencies: rootDevDependencies,
    ...rootPkgData
  } = JSON.parse(fs.readFileSync(path.resolve(rootPath, 'package.json'), 'utf-8'));

  /** Check if peerDependencies must be reflected from devDependencies */
  if (proedisMetadata.reflectPeerDependencies) {
    const pools = { root: rootDevDependencies, self: devDependencies };
    const declarations = normalizePeerDeclarations(proedisMetadata.reflectPeerDependencies);

    /** Rebuild both peer fields from scratch, the metadata is the single source of truth */
    pkgData.peerDependencies = {};
    const peerDependenciesMeta = {};

    declarations.forEach((declaration) => {
      pkgData.peerDependencies[declaration.name] = resolvePeerRange(declaration, pools);

      if (declaration.optional) {
        peerDependenciesMeta[declaration.name] = { optional: true };
      }
    });

    if (Object.keys(peerDependenciesMeta).length) {
      pkgData.peerDependenciesMeta = peerDependenciesMeta;
    }
    else {
      delete pkgData.peerDependenciesMeta;
    }
  }

  /**
   * Output formats the package actually emits, declared through 'proedisMetadata.buildFormats'
   * and mirrored from the rollup configuration. Both are produced by default; a package
   * consumed only through its 'bin', like the CLI, narrows the list and must not advertise
   * an entry point pointing at a directory it never wrote.
   */
  const buildFormats = proedisMetadata.buildFormats ?? [ 'cjs', 'esm' ];

  const hasCjs = buildFormats.includes('cjs');
  const hasEsm = buildFormats.includes('esm');

  /**
   * Build the conditional export block of a single entry point.
   *
   * Condition order is significant, because the first matching condition wins: 'types' has to
   * be resolved before any runtime condition, and 'import' before 'require'.
   *
   * @param entry Entry point path relative to each output directory, without extension
   * @return {object} The conditional block to place inside the exports map
   */
  const buildExportConditions = (entry) => ({
    types: `./types/${entry}.d.ts`,
    ...(hasEsm ? { import: `./esm/${entry}.js` } : {}),
    ...(hasCjs ? { require: `./cjs/${entry}.js` } : {})
  });

  /**
   * Additional entry points the package publishes, declared through 'proedisMetadata.exports'
   * as a list of directory names below 'src' — each one holding its own barrel 'index.ts'.
   *
   * They exist because rollup builds every package with 'preserveModules', so
   * 'esm/array/index.js' and its declaration are already on disk: exposing them costs nothing
   * and lets a consumer import a single module instead of the whole barrel.
   */
  const subpathEntries = proedisMetadata.exports ?? [];

  /**
   * Check if main reference must be created or not.
   *
   * 'main'/'module'/'types' are kept alongside 'exports' on purpose: TypeScript's classic
   * 'node' moduleResolution (what the @proedis/tsconfig 'base' preset still sets) ignores
   * 'exports' entirely, so removing them would break every consumer on that preset.
   *
   * The 'exports' map is what lets modern bundlers and native Node ESM pick the right
   * artifact. 'typesVersions' is the same courtesy extended to the subpaths: a project whose
   * moduleResolution predates 'exports' resolves the runtime file through its bundler anyway,
   * but would find no declaration for '<name>/<subpath>' without it.
   */
  /**
   * Stylesheets the package publishes, declared through 'proedisMetadata.styles' as file names
   * copied into each output directory by the 'assets' step.
   *
   * They need their own entries because the 'exports' map is a gate, not a hint: a consumer's
   * '@import "@proedis/ui-core/ui-core.css"' resolves through it, and a path that is not listed is
   * refused even though the file is right there in the tarball. There is no import/require
   * distinction for CSS, so one target is enough — the ESM directory when it exists, since a
   * bundler is what resolves this in practice.
   */
  const styleEntries = proedisMetadata.styles ?? [];
  const styleDirectory = hasEsm ? 'esm' : 'cjs';

  /**
   * The root entry point, with the stylesheet reachable from the **package name alone**.
   *
   * `@import '@proedis/ui-core'` and `import { Stack } from '@proedis/ui-core'` are the same
   * specifier resolved under different conditions: a CSS resolver asks for 'style' and never for
   * 'import', a bundler asks the opposite. Declaring both on '.' is what lets one name serve both,
   * and it is how 'tailwindcss' itself ships its own `index.css`.
   *
   * Order matters, because the first matching condition wins: 'types' stays ahead of everything, and
   * 'style' ahead of the runtime entries.
   */
  const buildRootExportConditions = () => {
    const conditions = buildExportConditions('index');

    if (!styleEntries.length) {
      return conditions;
    }

    const { types, ...runtime } = conditions;

    return { types, style: `./${styleDirectory}/${styleEntries[0]}`, ...runtime };
  };

  const mainReference = !proedisMetadata.noMain
    ? {
      main   : hasCjs ? './cjs/index.js' : './esm/index.js',
      ...(hasEsm ? { module: './esm/index.js' } : {}),
      types  : './types/index.d.ts',
      ...(styleEntries.length ? { style: `./${styleDirectory}/${styleEntries[0]}` } : {}),
      exports: {
        '.': buildRootExportConditions(),
        ...Object.fromEntries(subpathEntries.map((subpath) => (
          [ `./${subpath}`, buildExportConditions(`${subpath}/index`) ]
        ))),
        ...Object.fromEntries(styleEntries.map((style) => (
          [ `./${style}`, `./${styleDirectory}/${style}` ]
        ))),
        './package.json': './package.json'
      },
      ...(subpathEntries.length
        ? {
          typesVersions: {
            '*': Object.fromEntries(subpathEntries.map((subpath) => (
              [ subpath, [ `./types/${subpath}/index.d.ts` ] ]
            )))
          }
        }
        : {})
    }
    : {};

  /** Let a package declare itself free of import side effects, so bundlers can tree-shake it */
  const sideEffects = typeof proedisMetadata.sideEffects === 'boolean'
    ? { sideEffects: proedisMetadata.sideEffects }
    : {};

  /** Build the new package.json file */
  const newPackageData = {
    ...pkgData,
    ...mainReference,
    ...sideEffects,
    license      : rootPkgData.license,
    private      : false,
    author       : rootPkgData.author,
    homepage     : rootPkgData.homepage,
    repository   : {
      ...rootPkgData.repository,
      directory: relativePath
    },
    bugs         : rootPkgData.bugs,
    publishConfig: rootPkgData.publishConfig
  };

  /** Write the new json file */
  const targetPath = path.resolve(buildPath, 'package.json');
  const fileContent = JSON.stringify(newPackageData, null, 2);
  fs.writeFileSync(targetPath, fileContent, 'utf-8');

  /** Return created package.json data */
  return newPackageData;
};
