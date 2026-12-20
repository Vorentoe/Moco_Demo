import { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquare, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { TranslationPack } from '../data/translations';

interface PageFeedbackBarProps {
  pageKey: string;
  pageLabel: string;
  t: TranslationPack;
  onOpenMC311: (topic?: string) => void;
}

interface StoredFeedbackMap {
  [pageKey: string]: {
    vote: 'yes' | 'no';
    comment?: string;
    submittedAt: string;
  };
}

const STORAGE_KEY = 'moco_page_feedback_v1';

function readFeedbackMap(): StoredFeedbackMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredFeedbackMap;
  } catch {
    return {};
  }
}

export function PageFeedbackBar({
  pageKey,
  pageLabel,
  t,
  onOpenMC311,
}: PageFeedbackBarProps) {
  const [vote, setVote] = useState<'yes' | 'no' | null>(null);
  const [submittedNo, setSubmittedNo] = useState(false);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const saved = readFeedbackMap()[pageKey];
    if (saved) {
      setVote(saved.vote);
      setSubmittedNo(saved.vote === 'no');
      setComment(saved.comment ?? '');
    } else {
      setVote(null);
      setSubmittedNo(false);
      setComment('');
    }
  }, [pageKey]);

  const persistVote = (choice: 'yes' | 'no', note?: string) => {
    try {
      const current = readFeedbackMap();
      current[pageKey] = {
        vote: choice,
        comment: note?.trim() || undefined,
        submittedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleYes = () => {
    setVote('yes');
    setSubmittedNo(false);
    persistVote('yes');
  };

  const handleNo = () => {
    setVote('no');
    setSubmittedNo(false);
  };

  const handleSubmitNo = (e: React.FormEvent) => {
    e.preventDefault();
    persistVote('no', comment);
    setSubmittedNo(true);
  };

  return (
    <section
      aria-label="Page feedback"
      className="no-print surface-subtle border-t border-b border-hairline"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        {vote === null && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-semibold text-primary-ink">{t.feedbackQuestion}</p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleYes}
                className="btn-civic-secondary inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                <span>{t.feedbackYes}</span>
              </button>
              <button
                type="button"
                onClick={handleNo}
                className="btn-civic-secondary inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                <ThumbsDown className="w-4 h-4" aria-hidden="true" />
                <span>{t.feedbackNo}</span>
              </button>
            </div>
          </div>
        )}

        {vote === 'yes' && (
          <div role="status" aria-live="polite" className="flex items-center gap-2.5 text-sm text-primary-ink">
            <CheckCircle2 className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
            <span className="font-medium">{t.feedbackThanksYes}</span>
          </div>
        )}

        {vote === 'no' && !submittedNo && (
          <form onSubmit={handleSubmitNo} className="space-y-3 max-w-2xl">
            <label
              htmlFor="page-feedback-note"
              className="block text-sm font-semibold text-primary-ink"
            >
              {t.feedbackPromptNo}
            </label>
            <textarea
              id="page-feedback-note"
              rows={2}
              maxLength={400}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.feedbackPlaceholder}
              className="w-full rounded-lg surface-card border border-hairline px-3.5 py-2.5 text-sm text-primary-ink"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="btn-civic-primary min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                {t.feedbackSubmit}
              </button>
              <button
                type="button"
                onClick={() => onOpenMC311(`Website feedback (${pageLabel})`)}
                className="btn-civic-secondary inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>{t.feedbackReportMc311}</span>
              </button>
            </div>
          </form>
        )}

        {vote === 'no' && submittedNo && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-primary-ink"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
              <span className="font-medium">{t.feedbackThanksNo}</span>
            </div>
            <button
              type="button"
              onClick={() => onOpenMC311(`Website feedback (${pageLabel})`)}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              {t.feedbackReportMc311}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
