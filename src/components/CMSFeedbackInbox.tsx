import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  deleteFeedback,
  updateFeedback,
  type FeedbackRecord,
} from '../services/cmsData';
import { getReadableErrorMessage } from '../lib/firebase';
import { contactHref, type FeedbackStatus } from '../utils/feedback';

interface CMSFeedbackInboxProps {
  items: FeedbackRecord[];
  loading: boolean;
  /** Whether the server emails staff about new notes. */
  emailAlerts: boolean;
  staffName: string;
  onReload: () => Promise<void>;
  onFlash: (msg: string) => void;
  onError: (msg: string) => void;
}

const STATUS_LABELS: Record<FeedbackStatus, string> = {
  new: 'New',
  in_progress: 'In progress',
  done: 'Done',
};
const LANGUAGE_LABELS: Record<string, string> = { en: 'English', es: 'Spanish', fr: 'French', zh: 'Chinese' };

export function CMSFeedbackInbox({ items, loading, emailAlerts, staffName, onReload, onFlash, onError }: CMSFeedbackInboxProps) {
  const [showDone, setShowDone] = useState(false);
  const open = items.filter((item) => item.status !== 'done');
  const shown = showDone ? items.filter((item) => item.status === 'done') : open;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-primary-ink">Resident feedback</h2>
          <p className="mt-1 text-sm text-secondary-ink leading-relaxed">
            Notes sent from the bottom of each page. Only site admins can see them, because they can include
            contact details.{' '}
            {loading
              ? ''
              : emailAlerts
                ? 'Email alerts are on.'
                : 'Email alerts are off, so check here regularly.'}
          </p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => void onReload()}
          className="btn-civic-secondary min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex gap-2">
        {[false, true].map((done) => (
          <button
            key={String(done)}
            type="button"
            aria-pressed={showDone === done}
            onClick={() => setShowDone(done)}
            className={`${showDone === done ? 'btn-civic-primary' : 'btn-civic-secondary'} min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer tabular-nums`}
          >
            {done ? `Done (${items.length - open.length})` : `To review (${open.length})`}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="surface-card border border-hairline rounded-xl p-6 text-sm text-secondary-ink">
          {loading ? 'Loading notes…' : showDone ? 'No finished notes yet.' : 'Nothing to review.'}
        </p>
      ) : (
        <ul className="space-y-4">
          {shown.map((item) => (
            <FeedbackCard
              key={item.id}
              item={item}
              staffName={staffName}
              onReload={onReload}
              onFlash={onFlash}
              onError={onError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function FeedbackCard({
  item,
  staffName,
  onReload,
  onFlash,
  onError,
}: Omit<CMSFeedbackInboxProps, 'items' | 'loading' | 'emailAlerts'> & { item: FeedbackRecord }) {
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(item.staffNote);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const href = item.contact ? contactHref(item.contact) : null;
  const unchanged = status === item.status && note.trim() === item.staffNote;

  const run = async (action: () => Promise<void>, message: string) => {
    setBusy(true);
    try {
      await action();
      onFlash(message);
      await onReload();
    } catch (err) {
      onError(getReadableErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="surface-card border border-hairline rounded-xl p-5 space-y-4">
      <div className="space-y-2">
        <p className="text-sm text-muted-ink">
          <strong className="text-primary-ink">{item.pageLabel}</strong> · {item.createdAtLabel} ·{' '}
          {LANGUAGE_LABELS[item.language] ?? item.language}
        </p>
        <p lang={item.language} className="text-base text-primary-ink leading-relaxed whitespace-pre-wrap break-words">
          {item.message}
        </p>
        <p className="text-sm text-secondary-ink break-words">
          {item.contact ? (
            <>
              Reply to:{' '}
              {href ? (
                <a href={href} className="font-semibold accent-text underline underline-offset-4">
                  {item.contact}
                </a>
              ) : (
                item.contact
              )}
            </>
          ) : (
            'No contact details, so no reply is possible.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[12rem_1fr] gap-4">
        <label className="space-y-1.5 text-sm font-semibold text-primary-ink">
          <span className="block">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as FeedbackStatus)}
            className="w-full min-h-[44px] px-3 rounded-lg surface-canvas border border-hairline text-sm font-normal text-primary-ink"
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-sm font-semibold text-primary-ink">
          <span className="block">Staff note (residents don’t see this)</span>
          <textarea
            rows={2}
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm font-normal text-primary-ink"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={busy || unchanged}
          onClick={() =>
            void run(() => updateFeedback(item.id, status, note, staffName), 'Feedback updated.')
          }
          className="btn-civic-primary min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          Save
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            confirming ? void run(() => deleteFeedback(item.id), 'Feedback deleted.') : setConfirming(true)
          }
          className="btn-civic-secondary min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
        >
          {confirming ? 'Delete permanently?' : 'Delete'}
        </button>
        {confirming && (
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="min-h-[44px] px-2 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
          >
            Cancel
          </button>
        )}
        {item.handledByName && (
          <span className="text-sm text-muted-ink">
            Last updated by {item.handledByName}, {item.updatedAtLabel}
          </span>
        )}
      </div>
    </li>
  );
}
