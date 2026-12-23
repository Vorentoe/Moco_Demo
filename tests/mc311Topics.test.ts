import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MC311_TOPICS } from '../src/data/mc311Topics.ts';

test('topics are ranked by requests, with no repeats', () => {
  assert.equal(MC311_TOPICS.length, 100);
  MC311_TOPICS.forEach((topic, i) => {
    assert.equal(topic.rank, i + 1, topic.title);
    if (i > 0) assert.ok(topic.requests <= MC311_TOPICS[i - 1].requests, topic.title);
  });
  for (const key of ['title', 'countyTopic'] as const) {
    assert.equal(new Set(MC311_TOPICS.map((topic) => topic[key])).size, 100, key);
  }
});

test('articles have a county ID and a real date', () => {
  for (const { title, article } of MC311_TOPICS) {
    if (!article) continue;
    assert.match(article.id, /^1-[0-9A-Z]+$/, title);
    assert.equal(new Date(article.updated).toISOString().slice(0, 10), article.updated, title);
  }
});

test('covered topics point to a page that exists, and gaps point nowhere', () => {
  const pages = ['alerts', 'departments', 'hhs', 'housing', 'mc311', 'parks-rec', 'services', 'transit'];
  // Read as text: the file imports images, which Node can't load.
  const source = readFileSync(new URL('../src/data/departmentDetails.ts', import.meta.url), 'utf8');
  const departments = [...source.matchAll(/^    id: '([\w-]+)'/gm)].map(([, id]) => `#department/${id}`);
  const routes = new Set([...pages.map((id) => `#${id}`), ...departments]);
  for (const { title, coverage, route } of MC311_TOPICS) {
    if (coverage === 'no') assert.equal(route, undefined, title);
    else assert.ok(route && routes.has(route), `${title}: ${route}`);
  }
});
