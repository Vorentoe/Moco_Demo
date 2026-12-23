import { hasToolText, translateToolText } from '../data/toolTranslations';
import type { LanguageCode } from '../types/county';

/**
 * Text that staff can change, such as a service title or photo caption. Built-in wording is
 * translated; anything else stays in English and is marked so, for screen readers.
 */
export function DataText({ language, text }: { language: LanguageCode; text: string }) {
  if (language === 'en') return <>{text}</>;
  return hasToolText(text) ? <>{translateToolText(language, text)}</> : <span lang="en">{text}</span>;
}
