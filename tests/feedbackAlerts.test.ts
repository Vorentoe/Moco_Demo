import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFeedbackAlerts } from '../server/feedbackAlerts.ts';

const env = {
  RESEND_API_KEY: 'test-key',
  FEEDBACK_ALERT_FROM: 'Portal <alerts@example.com>',
  FEEDBACK_ALERT_TO: 'a@example.com, b@example.com',
  PUBLIC_SITE_URL: 'https://portal.example.com/',
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function recorder(respond: () => Promise<Response> = async () => new Response('{}')) {
  const sent: { url: string; auth: string; body: any }[] = [];
  const send = (async (url: string, init: RequestInit) => {
    sent.push({
      url,
      auth: (init.headers as Record<string, string>).Authorization,
      body: JSON.parse(String(init.body)),
    });
    return respond();
  }) as unknown as typeof fetch;
  return { sent, send };
}

test('the first note is emailed at once, and a burst is summed up in one more', async () => {
  const { sent, send } = recorder();
  const alerts = createFeedbackAlerts(env, { send, quietMs: 60 });
  assert.equal(alerts.configured, true);
  for (let i = 0; i < 4; i++) alerts.noteArrived();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, 'https://api.resend.com/emails');
  assert.equal(sent[0].auth, 'Bearer test-key');
  assert.deepEqual(sent[0].body.to, ['a@example.com', 'b@example.com']);
  assert.match(sent[0].body.text, /https:\/\/portal\.example\.com\/#staff-cms/);
  await wait(90);
  assert.equal(sent.length, 2);
  assert.match(sent[1].body.subject, /^3 new/);
  await wait(150);
  assert.equal(sent.length, 2, 'nothing is sent when nothing arrived');
  alerts.noteArrived();
  assert.equal(sent.length, 3, 'a later note is emailed at once again');
});

test('alerts stay off until fully set up', () => {
  const { sent, send } = recorder();
  for (const missing of ['RESEND_API_KEY', 'FEEDBACK_ALERT_FROM', 'FEEDBACK_ALERT_TO']) {
    const alerts = createFeedbackAlerts({ ...env, [missing]: '' }, { send });
    assert.equal(alerts.configured, false, missing);
    alerts.noteArrived();
  }
  assert.equal(createFeedbackAlerts({ ...env, FEEDBACK_ALERT_TO: 'not an address' }, { send }).configured, false);
  assert.equal(createFeedbackAlerts({}, { send }).configured, false);
  assert.equal(sent.length, 0);
});

test('a failing email service never throws', async () => {
  for (const respond of [async () => new Response('', { status: 500 }), async () => { throw new Error('down'); }]) {
    const { sent, send } = recorder(respond as () => Promise<Response>);
    createFeedbackAlerts(env, { send }).noteArrived();
    await wait(10);
    assert.equal(sent.length, 1);
  }
});
