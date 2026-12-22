import { findSiteAnswers, type SiteAnswer } from './answerFinder';

const SNAP_ID = 'hhs-snap-hours';
const MEDICAID_IDS = ['hhs-medicaid-hours', 'hhs-medicaid-rules'];

/** Benefit answers are checked against official sources, so they stay visible beside AI answers. */
export function isBenefitAnswer(answer: SiteAnswer): boolean {
  return answer.id.startsWith('hhs-');
}

/**
 * The best answer for a query, or one SNAP and one Medicaid answer when the work rules of both
 * programs match. findSiteAnswers leaves out the other program when a query names only one.
 */
export function findQuickAnswers(query: string, minScore = 0): SiteAnswer[] {
  const found = findSiteAnswers(query, 50).filter((a) => a.score >= minScore);
  if (found.length === 0) return [];

  const snap = found.find((a) => a.id === SNAP_ID);
  const medicaid = found.find((a) => MEDICAID_IDS.includes(a.id));
  if (snap && medicaid && isBenefitAnswer(found[0])) {
    return found.filter((a) => a === snap || a === medicaid);
  }
  return [found[0]];
}
