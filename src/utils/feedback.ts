/** Limits and checks for page feedback, shared by the form and the server. */
export const FEEDBACK_MESSAGE_MAX = 1000;
export const FEEDBACK_CONTACT_MAX = 160;
export const FEEDBACK_LANGUAGES = ['en', 'es', 'fr', 'zh'] as const;
export const FEEDBACK_STATUSES = ['new', 'in_progress', 'done'] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** How staff can reply: an email or phone link, or null when the text is neither. */
export function contactHref(contact: string): string | null {
  const text = contact.trim();
  if (EMAIL.test(text)) return `mailto:${encodeURIComponent(text).replace('%40', '@')}`;
  const digits = text.replace(/\D/g, '');
  return /^[\d\s()+.\-]+$/.test(text) && digits.length >= 10 && digits.length <= 15 ? `tel:${digits}` : null;
}
