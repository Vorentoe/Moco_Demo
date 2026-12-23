import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import express from 'express';
import { createWeatherAlertsRouter, toWeatherAlerts } from '../server/weatherAlerts.ts';

const NOW = Date.parse('2026-12-22T18:00:00-05:00');
const feature = (over: object = {}) => ({
  properties: {
    id: 'a', event: 'Winter Weather Advisory', status: 'Actual', messageType: 'Alert', urgency: 'Expected',
    onset: '2026-12-22T17:00:00-05:00', ends: '2026-12-23T07:00:00-05:00', expires: '2026-12-22T19:00:00-05:00',
    description: '* WHAT...Heavy snow\nexpected.\n\n* WHERE...Montgomery.', instruction: 'Slow down and use\ncaution.',
    geocode: { UGC: ['MDZ503', 'MDZ504'] }, ...over,
  },
});

test('puts warnings first and cleans up the text', () => {
  const alerts = toWeatherAlerts([feature(), feature({ id: 'b', event: 'Tornado Warning', geocode: { UGC: ['MDC031'] } })], NOW);
  assert.deepEqual(alerts.map((a) => [a.event, a.urgent]), [['Tornado Warning', true], ['Winter Weather Advisory', false]]);
  assert.deepEqual(alerts[1].details, ['What: Heavy snow expected.', 'Where: Montgomery.']);
  assert.deepEqual(alerts[1].whatToDo, ['Slow down and use caution.']);
});

test('drops tests, cancellations and alerts that are over', () => {
  const over = [
    { status: 'Test' }, { messageType: 'Cancel' }, { urgency: 'Past' }, { ends: '2026-12-22T17:59:00-05:00' },
    { ends: null, expires: '2026-12-22T17:59:00-05:00' },
  ];
  assert.deepEqual(toWeatherAlerts(over.map(feature), NOW), []);
});

test('uses the event end, not the message expiry, and names the affected part of the county', () => {
  const [alert] = toWeatherAlerts([feature({ onset: '2026-12-22T22:00:00-05:00', geocode: { UGC: ['MDZ503', 'VAZ505'] } })], NOW);
  assert.equal(alert.endsAt, '2026-12-23T07:00:00-05:00');
  assert.equal(alert.startsAt, '2026-12-22T22:00:00-05:00');
  assert.equal(alert.area, 'Northwest Montgomery County');
});

test('shares requests, rides out short outages, then admits it has no data', async (t) => {
  let now = NOW;
  let calls = 0;
  let up = true;
  let asked = '';
  const upstream = (async (url: string) => {
    calls += 1;
    asked = url;
    return up ? Response.json({ features: [feature()] }) : new Response('', { status: 500 });
  }) as unknown as typeof fetch;
  t.mock.method(console, 'error', () => {});
  const app = express().use(createWeatherAlertsRouter(upstream, () => now));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise((r) => server.once('listening', r));
  const get = () => fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);

  await Promise.all([get(), get(), get()]);
  assert.equal(calls, 1);
  for (const zone of ['MDC031', 'MDZ503', 'MDZ504']) assert.ok(asked.includes(zone));

  // One failed reply is retried within the same request.
  let failOnce = true;
  const flaky = (async () => {
    if (!failOnce) return Response.json({ features: [] });
    failOnce = false;
    return new Response('', { status: 502 });
  }) as unknown as typeof fetch;
  const second = express().use(createWeatherAlertsRouter(flaky, () => now)).listen(0, '127.0.0.1');
  t.after(() => second.close());
  await new Promise((r) => second.once('listening', r));
  assert.equal((await fetch(`http://127.0.0.1:${(second.address() as AddressInfo).port}/`)).status, 200);

  up = false;
  now += 2 * 60_000;
  const duringOutage = await get();
  assert.equal(duringOutage.status, 200);
  assert.equal((await duringOutage.json()).checkedAt, new Date(NOW).toISOString());
  now += 4 * 60_000;
  assert.equal((await get()).status, 503);
});
