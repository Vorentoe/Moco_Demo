import { ExternalLink } from 'lucide-react';
import { translateToolText } from '../data/toolTranslations';
import type { LanguageCode } from '../types/county';

interface OfficialSourceLinkProps {
  href?: string;
  label: string;
  /** Names the item for screen readers when several links share a label. */
  context?: string;
  /** The language of the label. */
  language?: LanguageCode;
}

export function OfficialSourceLink({ href, label, context, language = 'en' }: OfficialSourceLinkProps) {
  if (!href) return null;
  const about = context ? (language === 'en' ? ` for ${context}` : `: ${context}`) : '';
  const className = 'inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 min-h-[36px]';
  // Pages on this site, email and phone links stay in this tab.
  if (!href.startsWith('http')) {
    return (
      <a href={href} className={className}>
        <span>
          {label}
          {about && <span className="sr-only">{about}</span>}
        </span>
      </a>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <span>
        {label}
        <span className="sr-only">
          {about} {translateToolText(language, '(opens in a new tab)')}
        </span>
      </span>
      <ExternalLink className="w-4 h-4" aria-hidden="true" />
    </a>
  );
}
