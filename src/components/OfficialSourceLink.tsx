import { ExternalLink } from 'lucide-react';

interface OfficialSourceLinkProps {
  href?: string;
  label: string;
  /** Names the item for screen readers when several links share a label. */
  context?: string;
}

export function OfficialSourceLink({ href, label, context }: OfficialSourceLinkProps) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 min-h-[36px]"
    >
      <span>
        {label}
        <span className="sr-only">
          {context ? ` for ${context}` : ''} (opens in a new tab)
        </span>
      </span>
      <ExternalLink className="w-4 h-4" aria-hidden="true" />
    </a>
  );
}
