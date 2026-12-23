import { MC311_TOPICS, mc311ArticleUrl, type Mc311Topic } from '../data/mc311Topics';
import type { CountyDepartment } from '../types/county';
import { isSameWord } from './answerFinder';
import type { UnifiedSearchDocument } from './portalSearchIndex';
import { foldForSearch } from './searchTerms';

/** Agency codes in the county's data, matched to this site's departments. */
const AGENCY_DEPARTMENTS: Record<string, string> = {
  DEP: 'dep',
  DHCA: 'dhca',
  DOT: 'dot',
  DPS: 'dps',
  FIN: 'finance',
  HHS: 'dhhs',
  POL: 'police',
};

const slug = (text: string) => foldForSearch(text).replace(/ /g, '-');

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

function describe(topic: Mc311Topic, opensCountyPage: boolean): string {
  const call = `${opensCountyPage ? 'Or call' : 'Call'} ${topic.phone ?? '311 or 240-777-0311'}.`;
  return [
    topic.tip,
    opensCountyPage &&
      (topic.article?.onlineRequest
        ? 'Read about it or send a request on the county site.'
        : topic.article
          ? 'Read about it on the county site.'
          : 'Opens their own site.'),
    // Some tips already say which number to call.
    !/call /i.test(topic.tip ?? '') && call,
  ]
    .filter(Boolean)
    .join(' ');
}

/** One search result for each common 311 topic. It opens the county's own article when there is one. */
export function buildMc311Documents(departments: CountyDepartment[]): UnifiedSearchDocument[] {
  return MC311_TOPICS.map((topic) => {
    const department = departments.find((dept) => dept.id === AGENCY_DEPARTMENTS[topic.agency]);
    const url = topic.article ? mc311ArticleUrl(topic.article.id) : topic.link;
    return {
      id: `mc311-${slug(topic.title)}`,
      type: 'mc311',
      typeLabel: 'County 311',
      title: topic.title,
      summary: describe(topic, Boolean(url)),
      departmentId: department?.id ?? 'mc311',
      departmentName: department?.name ?? 'MC311 Customer Service Center',
      metaLine: topic.article ? `County page updated ${formatDate(topic.article.updated)}` : 'By phone',
      sortDate: topic.article ? Number(topic.article.updated.replace(/-/g, '')) : 20260101,
      onlineAvailable: Boolean(topic.article?.onlineRequest),
      audiences: topic.audience === 'business' ? ['business'] : ['residents'],
      searchText: topic.keywords.join(' ').toLowerCase(),
      target: url ? { kind: 'external', url } : { kind: 'route', hash: topic.route ?? '#mc311' },
      mc311: topic,
    };
  });
}

/**
 * Scores a topic for an English search. Most of the words must match, and only whole words count,
 * so 100 extra results do not crowd out the site's own pages.
 */
export function scoreMc311Topic(topic: Mc311Topic, query: string, tokens: string[]): number {
  const words = (text: string) => foldForSearch(text).split(' ');
  const has = (list: string[], token: string) => list.some((word) => isSameWord(word, token));
  const contains = (list: string[], phrase: string[]) =>
    list.some((_, i) => phrase.every((word, j) => list[i + j] && isSameWord(list[i + j], word)));

  const queryWords = words(query);
  const titleWords = words(topic.title);
  const phrases = topic.keywords.map(words);
  const inTitle = tokens.filter((token) => has(titleWords, token)).length;
  const matched = tokens.filter((token) => has([...titleWords, ...phrases.flat()], token)).length;
  const namesTopic = phrases.some(
    (phrase) => contains(queryWords, phrase) || contains(tokens, phrase),
  );
  if (matched === 0 || (!namesTopic && matched / tokens.length < 0.6)) return 0;

  let score = 30 * (matched / tokens.length) + 8 * Math.min(inTitle, 3);
  if (namesTopic) score += 35;
  if (phrases.some((phrase) => phrase.length === queryWords.length && contains(queryWords, phrase))) score += 60;
  else if ([titleWords, ...phrases].some((phrase) => contains(phrase, queryWords))) score += 15;
  // The site's own page comes first when it already answers the question.
  if (topic.coverage === 'yes') score *= 0.4;
  // More common topics win ties.
  return score + (100 - topic.rank) / 50;
}
