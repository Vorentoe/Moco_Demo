import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { RESIDENT_GUIDES } from '../src/data/residentGuides.ts';
import { hasToolText, TOOL_TEXT } from '../src/data/toolTranslations.ts';
import { GUIDE_TEXT } from '../src/data/topicText/guides.ts';

/** Names, places and street addresses, which stay as they are in every language. */
const SAME_IN_EVERY_LANGUAGE = new Set([
  'SNAP', 'Silver Spring', 'Rockville', 'Germantown', 'Wheaton', 'Gaithersburg',
  '8818 Georgia Avenue, Silver Spring, MD 20910',
  'Maryland Legal Aid', 'Housing Initiative Partnership', 'Latino Economic Development Center', 'Montgomery County Renters Alliance',
  'Bethesda Cares', 'Shepherd’s Table', 'The Lord’s Table', 'Clínicas legales gratuitas (Español)',
]);

const texts = new Set(
  RESIDENT_GUIDES.flatMap((p) => [
    p.title, p.summary, p.notice, p.who, p.cost, p.time, p.action.label, p.hub?.label,
    ...(p.need ?? []), ...(p.goodToKnow ?? []), ...(p.steps ?? []).flatMap((s) => [s.title, s.text]),
    ...(p.links ?? []).map((l) => l.label),
    ...p.sections.flatMap((s) => [
      s.title, ...(s.text ?? []), ...(s.items ?? []), ...(s.facts ?? []).flat(), ...(s.links ?? []).map((l) => l.label),
    ]),
  ]).filter((text) => text !== undefined),
);

test('everything on the guide pages is translated', () => {
  const missing = [...texts].filter(
    (text) => !hasToolText(text) && !SAME_IN_EVERY_LANGUAGE.has(text) && !/^\$[\d,.]+$/.test(text),
  );
  assert.deepEqual(missing, []);
});

test('no guide text is left over', () => {
  const layout = readFileSync(new URL('../src/components/ResidentPageView.tsx', import.meta.url), 'utf8');
  assert.deepEqual(Object.keys(GUIDE_TEXT).filter((text) => !texts.has(text) && !layout.includes(`'${text}'`)), []);
});

test('fees, phone numbers, addresses, ZIP codes and bus routes survive translation', () => {
  const figures = (text: string) => (text.match(/\$[\d,.]*\d|\d+%|\b20\d{3}\b|\b[MP]\d[\dX]\b|\b\d{3}-\d{3}-\d{4}\b|\b\d{2,5} [A-Z][a-z]+ [A-Z][a-z]+/g) ?? []).sort();
  for (const text of texts) {
    for (const translation of TOOL_TEXT[text] ?? []) assert.deepEqual(figures(translation), figures(text), translation);
  }
});
