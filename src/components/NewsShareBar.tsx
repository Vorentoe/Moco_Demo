import { useState } from 'react';
import { Check, Link2, Mail, Share2 } from 'lucide-react';
import type { NewsItem } from '../types/county';

interface NewsShareBarProps {
  article: NewsItem;
  compact?: boolean;
}

export function getNewsArticleShareUrl(articleId: string): string {
  if (typeof window === 'undefined') {
    return `#news-events/${encodeURIComponent(articleId)}`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#news-events/${encodeURIComponent(articleId)}`;
}

export function NewsShareBar({ article, compact = false }: NewsShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const shareUrl = getNewsArticleShareUrl(article.id);
  const shareTitle = `${article.title} — Montgomery County, MD`;
  const shareSummary = article.deck;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(shareTitle);
  const encodedBody = encodeURIComponent(
    `${article.title}\n\n${shareSummary}\n\nRead the full county announcement:\n${shareUrl}`,
  );

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        input.setAttribute('readonly', 'true');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setStatusMessage('Article link copied to clipboard.');
      window.setTimeout(() => {
        setCopied(false);
        setStatusMessage(null);
      }, 2600);
    } catch {
      setStatusMessage('Unable to copy automatically. Copy the page URL from your address bar.');
    }
  };

  const handleNativeShare = async () => {
    if (!supportsNativeShare) return;
    try {
      await navigator.share({
        title: shareTitle,
        text: shareSummary,
        url: shareUrl,
      });
    } catch {
      // User cancelled share dialog
    }
  };

  const btnClass = compact
    ? 'inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold surface-canvas border border-hairline text-primary-ink hover:border-[var(--border-strong)] transition-colors cursor-pointer'
    : 'inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold surface-canvas border border-hairline text-primary-ink hover:border-[var(--border-strong)] transition-colors cursor-pointer';

  return (
    <div
      className="surface-subtle border border-hairline rounded-xl p-3.5 sm:p-4 space-y-2.5"
      aria-label="Share this announcement"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-ink">
          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Share announcement</span>
        </span>
        {statusMessage && (
          <span role="status" aria-live="polite" className="text-xs font-semibold accent-text">
            {statusMessage}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share "${article.title}" on Facebook`}
          className={btnClass}
        >
          <svg
            className="w-3.5 h-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
          </svg>
          <span>Facebook</span>
        </a>

        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share "${article.title}" on X`}
          className={btnClass}
        >
          <svg
            className="w-3.5 h-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          <span>X</span>
        </a>

        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share "${article.title}" on LinkedIn`}
          className={btnClass}
        >
          <svg
            className="w-3.5 h-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.45 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
          </svg>
          <span>LinkedIn</span>
        </a>

        <a
          href={`mailto:?subject=${encodedTitle}&body=${encodedBody}`}
          aria-label={`Email "${article.title}"`}
          className={btnClass}
        >
          <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Email</span>
        </a>

        <button
          type="button"
          onClick={() => void handleCopyLink()}
          className={btnClass}
          aria-label={`Copy link to "${article.title}"`}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 shrink-0 accent-text" aria-hidden="true" />
          ) : (
            <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{copied ? 'Link copied' : 'Copy link'}</span>
        </button>

        {supportsNativeShare && (
          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className={btnClass}
            aria-label={`More share options for "${article.title}"`}
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>More</span>
          </button>
        )}
      </div>
    </div>
  );
}
