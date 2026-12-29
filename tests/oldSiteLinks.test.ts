import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { OLD_SITE_LINKS } from '../src/data/oldSiteLinks.ts';

const root = new URL('../', import.meta.url);
const LIST = 'src/data/oldSiteLinks.ts';
/** Separate county systems, which stay when the old site goes. */
const KEPT_SYSTEMS = ['www2', 'www3', 'apps', 'permittingservices', 'gis3', 'depgis', 'geohub', 'data'];
const COUNTY_URL = /\/\/(?:([\w.-]+)\.)?montgomerycountymd\.gov/gi;

const files = [...globSync('{src,server}/**/*.{ts,tsx,css}', { cwd: root }), 'server.ts', 'index.html'].map(
  (path) => ({ path: path.replaceAll('\\', '/'), text: readFileSync(new URL(path, root), 'utf8') }),
);
/** Comments may name the page a fact came from. */
const isComment = (line: string) => /^\s*(\/\/|\/?\*)/.test(line);

function oldSiteHosts(line: string): string[] {
  return [...line.matchAll(COUNTY_URL)]
    .filter((m) => !KEPT_SYSTEMS.includes((m[1] ?? '').toLowerCase()))
    .map((m) => m[0]);
}

test('old county site addresses are written only in the list', () => {
  const found = files
    .filter((f) => f.path !== LIST)
    .flatMap((f) =>
      f.text.split('\n').flatMap((line, i) =>
        !isComment(line) && oldSiteHosts(line).length > 0 ? [`${f.path}:${i + 1}`] : [],
      ),
    );
  assert.deepEqual(found, [], `Link to a page on this site, or add the address to ${LIST}`);
});

test('the check tells the old site from the systems that stay', () => {
  for (const url of ['https://www.montgomerycountymd.gov/x', 'http://montgomerycountymd.gov', 'https://assets.montgomerycountymd.gov/a.pdf', 'https://mcg.montgomerycountymd.gov/elections']) {
    assert.equal(oldSiteHosts(url).length, 1, url);
  }
  for (const text of ['https://www3.montgomerycountymd.gov/311/', 'https://apps.montgomerycountymd.gov/x', 'mailto:ig@montgomerycountymd.gov']) {
    assert.equal(oldSiteHosts(text).length, 0, text);
  }
});

test('every entry is used, listed once and has a plan', () => {
  const code = files.filter((f) => f.path !== LIST).map((f) => f.text).join('\n');
  const entries = Object.entries(OLD_SITE_LINKS);
  assert.deepEqual(entries.filter(([key]) => !code.includes(`oldSiteUrl('${key}')`)).map(([key]) => key), [], 'Delete unused entries');
  assert.equal(new Set(entries.map(([, link]) => link.url)).size, entries.length);

  const departments = readFileSync(new URL('src/data/departmentDetails.ts', root), 'utf8');
  for (const [key, link] of entries) {
    assert.ok(link.replacement, key);
    assert.ok(link.owner === 'pio' || departments.includes(`id: '${link.owner}'`), `${key}: unknown owner ${link.owner}`);
  }
});
