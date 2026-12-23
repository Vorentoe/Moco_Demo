import { useEffect, useRef, useState } from 'react';
import type { TranslationPack } from '../data/translations';
import { sendFeedback } from '../lib/dataClient';
import type { LanguageCode } from '../types/county';
import { FEEDBACK_CONTACT_MAX, FEEDBACK_MESSAGE_MAX, contactHref } from '../utils/feedback';

interface FeedbackFormProps {
  pageKey: string;
  pageLabel: string;
  language: LanguageCode;
  t: TranslationPack;
}

const FIELD =
  'w-full rounded-lg surface-card border border-hairline px-3.5 py-2.5 text-base text-primary-ink';

/** Sends a note to the inbox in the staff area. It only says "sent" once the server has saved it. */
export function FeedbackForm({ pageKey, pageLabel, language, t }: FeedbackFormProps) {
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed' | 'badContact'>('idle');
  const sentRef = useRef<HTMLParagraphElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state === 'sent') sentRef.current?.focus();
  }, [state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === 'sending') return;
    if (contact.trim() && !contactHref(contact)) {
      setState('badContact');
      contactRef.current?.focus();
      return;
    }
    setState('sending');
    try {
      await sendFeedback({ pageKey, pageLabel, language, message, contact });
      setState('sent');
    } catch {
      setState('failed');
    }
  };

  if (state === 'sent') {
    return (
      <p ref={sentRef} tabIndex={-1} className="text-base font-semibold text-primary-ink focus:outline-none">
        {t.feedbackSent}
      </p>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 max-w-2xl">
      <div className="space-y-1.5">
        <label htmlFor="feedback-message" className="block text-base font-semibold text-primary-ink">
          {t.feedbackMessageLabel}
        </label>
        <p id="feedback-hint" className="text-sm text-secondary-ink leading-relaxed">
          {t.feedbackHint}
        </p>
        <textarea
          id="feedback-message"
          aria-describedby="feedback-hint"
          rows={3}
          required
          minLength={3}
          maxLength={FEEDBACK_MESSAGE_MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={FIELD}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="feedback-contact" className="block text-base font-semibold text-primary-ink">
          {t.feedbackContactLabel}
        </label>
        <input
          ref={contactRef}
          id="feedback-contact"
          type="text"
          maxLength={FEEDBACK_CONTACT_MAX}
          value={contact}
          aria-invalid={state === 'badContact'}
          aria-describedby={state === 'badContact' ? 'feedback-contact-error' : undefined}
          onChange={(e) => {
            setContact(e.target.value);
            if (state === 'badContact') setState('idle');
          }}
          className={FIELD}
        />
        {state === 'badContact' && (
          <p id="feedback-contact-error" role="alert" className="text-sm font-semibold text-primary-ink">
            {t.feedbackContactError}
          </p>
        )}
      </div>
      {state === 'failed' && (
        <p role="alert" className="text-base font-semibold text-primary-ink">
          {t.feedbackFailed}
        </p>
      )}
      <button
        type="submit"
        aria-disabled={state === 'sending'}
        className="btn-civic-primary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold cursor-pointer"
      >
        {state === 'sending' ? t.feedbackSending : t.feedbackSend}
      </button>
    </form>
  );
}
