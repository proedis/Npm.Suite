import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';


/* --------
 * Constants
 * -------- */
const PACKAGES_DIRECTORY = 'packages';

const REGISTRY = 'https://registry.npmjs.org';


/* --------
 * Why this exists
 * --------
 * The Publish workflow authenticates through npm's trusted publishing, which npm keeps per package
 * and which can only be set on a package already on the registry. A new package is therefore
 * published by hand once, and its trust has to be configured right after: when that second step is
 * skipped, the first run of the workflow that reaches the package fails with a bare `E404`, and lerna
 * stops there, leaving every package after it unpublished too.
 *
 * And since 2026-10-02 npm expires a configuration 48 hours after its creation unless a publish uses it:
 * configured on the day of the first publish by hand, it is dead by the time the first release through
 * the workflow comes days later, while `npm trust list` still prints it as valid.
 *
 * Reading the trust itself needs an `npm login` session of an owner. What the registry tells anyone is
 * who published the latest version: a version published by the workflow carries a `trustedPublisher`
 * on its `_npmUser`, which means a configuration validated by that publish, one that no longer expires.
 * A package whose latest version came from a machine has a configuration missing or possibly expired.
 * That is a strong hint, not a proof: a configuration revoked after a release through the workflow goes
 * unnoticed here.
 */


/* --------
 * Helpers
 * -------- */

/** Every public manifest of the suite, `packages/<group>/<name>/package.json` */
function publicPackages() {
  const manifests = [];

  for (const group of readdirSync(PACKAGES_DIRECTORY)) {
    const groupDirectory = join(PACKAGES_DIRECTORY, group);

    for (const name of readdirSync(groupDirectory)) {
      const manifestPath = join(groupDirectory, name, 'package.json');

      if (!existsSync(manifestPath)) {
        continue;
      }

      const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

      if (!manifest.private) {
        manifests.push({ name: manifest.name, version: manifest.version });
      }
    }
  }

  return manifests.sort((a, b) => a.name.localeCompare(b.name));
}


/** What the registry says of one package: missing, published by the workflow, or by hand */
async function inspect({ name, version }) {
  const response = await fetch(`${REGISTRY}/${name.replace('/', '%2F')}`);

  if (response.status === 404) {
    return { name, version, state: 'missing' };
  }

  if (!response.ok) {
    throw new Error(`${name}: the registry answered ${response.status}`);
  }

  const document = await response.json();
  const times = document.time ?? {};

  /** The latest version by publish time, so a placeholder published after the real one counts too */
  const latest = Object.keys(document.versions ?? {})
    .sort((a, b) => (times[a] ?? '').localeCompare(times[b] ?? ''))
    .at(-1);

  const publisher = document.versions?.[latest]?._npmUser;

  return {
    name,
    version,
    latest,
    pending: !(version in (document.versions ?? {})),
    state  : publisher?.trustedPublisher ? 'trusted' : 'by-hand',
    by     : publisher?.name ?? 'unknown'
  };
}


/* --------
 * Main
 * -------- */
const results = await Promise.all(publicPackages().map(inspect));

const flagged = results.filter(result => result.state !== 'trusted');

for (const result of results) {
  const mark = result.state === 'trusted' ? '✓' : '⚠️';
  const pending = result.pending ? `, ${result.version} not published yet` : '';

  if (result.state === 'missing') {
    console.error(`${mark} ${result.name}: not on the registry${pending}`);
  }
  else {
    console.error(`${mark} ${result.name}: ${result.latest} published by ${result.by}${pending}`);
  }
}

if (flagged.length) {
  console.error('');
  console.error('These packages have never been published by the workflow: their trusted publisher is missing,');
  console.error('or expired, since npm drops a configuration no publish used within 48 hours of its creation.');
  console.error('A package not on the registry is published by hand first. Then an owner, after `npm login`,');
  console.error('revokes what `trust list` prints (expired entries look valid there), creates it again, and runs');
  console.error('the Publish workflow within 48 hours:');
  console.error('');

  for (const { name } of flagged) {
    console.error(`  npx -y npm@11 trust list ${name}`);
    console.error(`  npx -y npm@11 trust revoke ${name} --id=<id from the list>`);
    console.error(`  npx -y npm@11 trust github ${name} --repo proedis/Npm.Suite --file publish.yml --env npm --allow-publish --yes`);
    console.error('');
  }

  process.exitCode = 1;
}
