import {
  retrieveCountyKnowledgeForQuery,
  type RagKnowledgeChunk,
} from './countyKnowledgeBuilder';
import { scoreSearchDocument, type UnifiedSearchDocument } from './portalSearchIndex';

export interface AiSiteSearchResponse {
  answer: string;
  matchedIds: string[];
  followUpSuggestions: string[];
  confidence: 'high' | 'medium' | 'low';
  isEmergency: boolean;
  suggestedMc311: {
    shouldOffer: boolean;
    topic: string;
    description: string;
  };
}

export async function runAiSiteSearch(params: {
  query: string;
  index: UnifiedSearchDocument[];
  ragChunks: RagKnowledgeChunk[];
  signal?: AbortSignal;
}): Promise<AiSiteSearchResponse> {
  const cleanQuery = params.query.trim();
  if (cleanQuery.length < 2) {
    throw new Error('Enter at least 2 characters to search.');
  }

  // Send all hubs, services, documents, alerts, plus top-scored departments/news/events
  // so Gemini can semantically match across the entire published site while staying compact.
  const rankedCatalog = params.index
    .map((doc) => ({
      doc,
      score: scoreSearchDocument(doc, cleanQuery),
      priority:
        doc.type === 'hub' || doc.type === 'service' || doc.type === 'document' || doc.type === 'alert'
          ? 1
          : 0,
    }))
    .sort((a, b) => b.score - a.score || b.priority - a.priority)
    .slice(0, 120)
    .map(({ doc }) => ({
      id: doc.id,
      type: doc.typeLabel,
      title: doc.title,
      summary: doc.summary,
      department: doc.departmentName,
    }));

  const knowledgeContext = retrieveCountyKnowledgeForQuery(cleanQuery, params.ragChunks, 16);

  const response = await fetch('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: cleanQuery,
      catalog: rankedCatalog,
      knowledgeContext,
    }),
    signal: params.signal,
  });

  const data = (await response.json()) as Partial<AiSiteSearchResponse> & { error?: string };

  if (!response.ok || !data.answer) {
    throw new Error(
      data.error || 'Could not reach AI search right now. Direct matching pages are shown below.',
    );
  }

  return {
    answer: data.answer,
    matchedIds: Array.isArray(data.matchedIds) ? data.matchedIds : [],
    followUpSuggestions: Array.isArray(data.followUpSuggestions) ? data.followUpSuggestions : [],
    confidence:
      data.confidence === 'high' || data.confidence === 'medium' || data.confidence === 'low'
        ? data.confidence
        : 'medium',
    isEmergency: Boolean(data.isEmergency),
    suggestedMc311: {
      shouldOffer: Boolean(data.suggestedMc311?.shouldOffer),
      topic: data.suggestedMc311?.topic || '',
      description: data.suggestedMc311?.description || '',
    },
  };
}
