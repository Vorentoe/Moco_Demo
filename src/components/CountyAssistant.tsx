import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  MessageSquareText,
  Phone,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import mocoOfficialSeal from '../assets/images/moco-official-apple-icon.png';
import {
  retrieveCountyKnowledgeForQuery,
  type RagKnowledgeChunk,
} from '../utils/countyKnowledgeBuilder';

export interface MC311PrefillDraft {
  topic?: string;
  location?: string;
  description?: string;
}

interface Citation {
  label: string;
  href: string;
  phone: string;
}

interface SuggestedMC311 {
  shouldOffer: boolean;
  topic: string;
  location: string;
  description: string;
}

interface GuideMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  languageDetected?: string;
  confidence?: 'high' | 'medium' | 'low';
  isEmergency?: boolean;
  citations?: Citation[];
  suggestedMc311?: SuggestedMC311;
}

interface CountyAssistantProps {
  ragChunks: RagKnowledgeChunk[];
  onNavigate: (hash: string) => void;
  onPrefillMC311: (draft: MC311PrefillDraft) => void;
}

const STARTER_PROMPTS = [
  "I'm losing my job and behind on rent in Silver Spring — what should I apply for first?",
  '¿Cuál es el límite de aumento de renta este año?',
  'How do I find my trash and recycling pickup day?',
  'Medicaid 갱신에 대해 알려주세요',
];

export function CountyAssistant({
  ragChunks,
  onNavigate,
  onPrefillMC311,
}: CountyAssistantProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<GuideMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, error]);

  const sendQuestion = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;

    const userMsg: GuideMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const retrievalQuery = nextHistory
        .slice(-3)
        .map((m) => m.content)
        .join(' ');
      const focusedKnowledge = retrieveCountyKnowledgeForQuery(retrievalQuery, ragChunks, 14);

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.slice(-10).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          knowledgeContext: focusedKnowledge,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        reply?: string;
        languageDetected?: string;
        confidence?: 'high' | 'medium' | 'low';
        isEmergency?: boolean;
        citations?: Citation[];
        suggestedMc311?: SuggestedMC311;
      };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Could not get a response right now. Please try again.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply || '',
          languageDetected: data.languageDetected,
          confidence: data.confidence,
          isEmergency: Boolean(data.isEmergency),
          citations: Array.isArray(data.citations) ? data.citations : [],
          suggestedMc311: data.suggestedMc311,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the county guide. Please try the instant Answer Finder or MC311.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Calm Floating Launcher (positioned safely above mobile bottom nav) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Montgomery County multilingual guide"
          className="no-print fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 btn-civic-primary min-h-[48px] px-4 py-2.5 rounded-full shadow-lg inline-flex items-center gap-2 text-sm font-semibold cursor-pointer"
        >
          <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Ask Guide</span>
        </button>
      )}

      {/* Slide-Over Accessible Grounded Guide Drawer */}
      {open && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="county-guide-title"
            className="w-full max-w-md h-full surface-canvas border-l border-hairline flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="surface-card border-b border-hairline px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-white overflow-hidden shrink-0 inline-flex items-center justify-center">
                  <img
                    src={mocoOfficialSeal}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-contain scale-[1.18]"
                  />
                </span>
                <div className="min-w-0">
                  <h2
                    id="county-guide-title"
                    className="font-display text-base font-semibold text-primary-ink leading-tight truncate"
                  >
                    County Guide
                  </h2>
                  <p className="text-[11px] text-muted-ink truncate">
                    Multilingual · Cited from county pages
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    aria-label="Start new conversation"
                    onClick={() => {
                      setMessages([]);
                      setError(null);
                    }}
                    className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close County Guide"
                  onClick={() => setOpen(false)}
                  className="min-w-[40px] min-h-[40px] -mr-1 rounded-lg flex items-center justify-center text-secondary-ink hover:text-primary-ink cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Grounded Scope & Safety Notice */}
            <div className="surface-subtle border-b border-hairline px-4 sm:px-5 py-2.5 text-[11px] sm:text-xs text-secondary-ink leading-snug">
              Not for emergencies—call <strong className="text-primary-ink">911</strong>. Do not
              share SSNs, bank numbers, or passwords.
            </div>

            {/* Messages Area */}
            <div
              className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4"
              aria-live="polite"
            >
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="surface-card border border-hairline rounded-xl p-4 space-y-1.5">
                    <p className="text-sm font-semibold text-primary-ink">
                      Ask in any language
                    </p>
                    <p className="text-xs sm:text-sm text-secondary-ink leading-relaxed">
                      I answer strictly from live Montgomery County services, schedules, housing,
                      HHS, and office guides—and I can pre-fill an MC311 request when you need
                      follow-up.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-ink">Try asking:</p>
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendQuestion(prompt)}
                        className="w-full text-left surface-card border border-hairline hover:border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-primary-ink transition-colors cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={msg.role === 'user' ? 'flex justify-end' : 'space-y-2.5'}
                >
                  {msg.role === 'user' ? (
                    <div className="max-w-[85%] btn-civic-primary rounded-2xl rounded-br-sm px-4 py-2.5 text-sm leading-relaxed">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="surface-card border border-hairline rounded-2xl rounded-bl-sm p-4 space-y-3">
                      {msg.isEmergency && (
                        <div
                          role="alert"
                          className="rounded-lg border border-hairline px-3 py-2 text-xs font-semibold text-primary-ink flex items-start gap-2"
                          style={{ backgroundColor: 'var(--accent-gold-bg)' }}
                        >
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            For immediate emergencies call <strong>911</strong>. Mental health
                            crisis support: <strong>240-777-4000</strong> or <strong>988</strong>.
                          </span>
                        </div>
                      )}

                      <p className="text-sm text-primary-ink leading-relaxed whitespace-pre-line">
                        {msg.content}
                      </p>

                      {msg.confidence === 'low' && (
                        <p className="text-xs text-muted-ink">
                          Note: Our published site pages did not cover every detail—verify with
                          MC311 at 311 or 240-777-0311.
                        </p>
                      )}

                      {/* Cited Source Links */}
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="pt-2.5 border-t border-hairline space-y-1.5">
                          <p className="text-[11px] font-medium text-muted-ink">Sources</p>
                          <div className="flex flex-col gap-1.5">
                            {msg.citations.map((cite, idx) => (
                              <button
                                key={`${cite.href}-${idx}`}
                                type="button"
                                onClick={() => {
                                  onNavigate(cite.href);
                                  setOpen(false);
                                }}
                                className="text-left text-xs font-semibold accent-text hover:underline inline-flex items-center justify-between gap-2 py-1 cursor-pointer"
                              >
                                <span className="inline-flex items-center gap-1.5 min-w-0">
                                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span className="truncate">{cite.label}</span>
                                </span>
                                {cite.phone && (
                                  <span className="text-[11px] font-mono-tabular text-muted-ink shrink-0 inline-flex items-center gap-1">
                                    <Phone className="w-3 h-3" aria-hidden="true" />
                                    {cite.phone}
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* One-click MC311 Pre-fill Handoff */}
                      {msg.suggestedMc311?.shouldOffer && (
                        <div className="pt-2 border-t border-hairline">
                          <button
                            type="button"
                            onClick={() => {
                              onPrefillMC311({
                                topic: msg.suggestedMc311?.topic,
                                location: msg.suggestedMc311?.location,
                                description: msg.suggestedMc311?.description,
                              });
                              setOpen(false);
                            }}
                            className="btn-civic-secondary w-full min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Pre-fill MC311 request</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="surface-card border border-hairline rounded-2xl rounded-bl-sm px-4 py-3 text-xs text-secondary-ink">
                  Checking county pages…
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="surface-subtle border border-hairline rounded-xl px-4 py-3 text-xs sm:text-sm text-primary-ink space-y-2"
                >
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('#mc311');
                      setOpen(false);
                    }}
                    className="underline font-semibold accent-text text-xs cursor-pointer"
                  >
                    Open MC311 form instead
                  </button>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendQuestion(input);
              }}
              className="surface-card border-t border-hairline p-3.5 sm:p-4 flex items-end gap-2.5"
            >
              <label htmlFor="county-guide-input" className="sr-only">
                Ask a question about Montgomery County services in any language
              </label>
              <textarea
                id="county-guide-input"
                ref={inputRef}
                rows={1}
                maxLength={1500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendQuestion(input);
                  }
                }}
                placeholder="Ask a question in any language…"
                className="flex-1 min-h-[44px] max-h-28 px-3.5 py-2.5 rounded-xl surface-canvas border border-hairline text-sm text-primary-ink resize-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send question"
                className="btn-civic-primary min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
