import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactHref } from '../src/utils/feedback.ts';

test('contact details become a safe email or phone link', () => {
  assert.equal(contactHref(' ana@example.com '), 'mailto:ana@example.com');
  assert.equal(contactHref('(240) 555-0100'), 'tel:2405550100');
  assert.equal(contactHref('a@b.co?bcc=x@y.co'), null);
  for (const text of ['', 'call me', '555-0100', 'javascript:alert(1)', 'ana@example']) {
    assert.equal(contactHref(text), null, text);
  }
});
