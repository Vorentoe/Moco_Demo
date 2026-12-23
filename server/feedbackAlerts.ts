/** Emails staff when resident feedback arrives, through Resend (https://resend.com/docs). */

/** At most one email per window; notes that arrive in between are counted in the next one. */
const QUIET_MS = 15 * 60_000;
const TIMEOUT_MS = 10_000;
const EMAIL = /^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/;

export interface FeedbackAlerts {
  configured: boolean;
  /** Returns at once: a slow or failed email must never affect the resident. */
  noteArrived: () => void;
}

type Env = Record<string, string | undefined>;

export function createFeedbackAlerts(
  env: Env,
  options: { quietMs?: number; send?: typeof fetch } = {},
): FeedbackAlerts {
  const { quietMs = QUIET_MS, send = fetch } = options;
  const key = env.RESEND_API_KEY?.trim();
  const from = env.FEEDBACK_ALERT_FROM?.trim();
  const to = (env.FEEDBACK_ALERT_TO ?? '').split(',').map((address) => address.trim()).filter(Boolean);

  if (!key || !from || to.length === 0 || to.length > 50 || !to.every((address) => EMAIL.test(address))) {
    if (key || from || to.length > 0) {
      console.warn(
        'Feedback email alerts are off: set RESEND_API_KEY, FEEDBACK_ALERT_FROM and FEEDBACK_ALERT_TO (addresses separated by commas).',
      );
    }
    return { configured: false, noteArrived: () => {} };
  }

  const site = env.PUBLIC_SITE_URL?.trim() || (env.RAILWAY_PUBLIC_DOMAIN ? `https://${env.RAILWAY_PUBLIC_DOMAIN}` : '');
  const inbox = site ? `${site.replace(/\/+$/, '')}/#staff-cms` : '';
  let waiting = 0;
  let quiet = false;

  async function sendAlert(count: number): Promise<void> {
    const what = count === 1 ? 'A resident sent a note' : `Residents sent ${count} notes`;
    try {
      const res = await send('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          'User-Agent': 'resident-portal/1.0',
        },
        // What residents wrote stays out: it is private, and anyone can write anything in it.
        body: JSON.stringify({
          from,
          to,
          subject: count === 1 ? 'New resident feedback' : `${count} new resident feedback notes`,
          text: `${what} about the resident portal.\n\nTo read and follow up, sign in to the staff area and open the Feedback tab.${inbox ? `\n${inbox}` : ''}\n`,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) console.error(`Feedback email alert was not sent: the email service answered ${res.status}.`);
    } catch (err) {
      console.error('Feedback email alert was not sent:', err instanceof Error ? err.message : err);
    }
  }

  function flush() {
    if (waiting === 0) {
      quiet = false;
      return;
    }
    const count = waiting;
    waiting = 0;
    quiet = true;
    setTimeout(flush, quietMs).unref();
    void sendAlert(count);
  }

  return {
    configured: true,
    noteArrived() {
      waiting += 1;
      if (!quiet) flush();
    },
  };
}
