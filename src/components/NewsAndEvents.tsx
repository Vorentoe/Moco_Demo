import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, CalendarPlus, MapPin, X } from 'lucide-react';
import type { CountyEvent, EventCategory, NewsItem } from '../types/county';
import type { TranslationPack } from '../data/translations';
import { AccessibleImage } from './AccessibleImage';
import { NewsShareBar } from './NewsShareBar';

interface NewsAndEventsProps {
  t: TranslationPack;
  news: NewsItem[];
  events: CountyEvent[];
  onViewAll?: (tab: 'all' | 'news' | 'events') => void;
  onOpenArticle?: (articleId: string) => void;
}

function downloadEventIcs(event: CountyEvent) {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Montgomery County MD//Resident Portal//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@montgomerycountymd.gov`,
    `DTSTART:${event.isoStart}`,
    `DTEND:${event.isoEnd}`,
    `SUMMARY:${event.title}`,
    `LOCATION:${event.location}`,
    `DESCRIPTION:${event.summary} (${event.accessibility})`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function NewsAndEvents({
  t,
  news,
  events,
  onViewAll,
  onOpenArticle,
}: NewsAndEventsProps) {
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [eventFilter, setEventFilter] = useState<EventCategory>('all');
  const [savedCalendarMsg, setSavedCalendarMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedArticle(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedArticle]);

  const leadStory = news[0];
  const secondaryStories = news.slice(1, 3);

  const filteredEvents = useMemo(() => {
    const list = eventFilter === 'all' ? events : events.filter((e) => e.category === eventFilter);
    return list.slice(0, 4);
  }, [events, eventFilter]);

  const eventTabs: { id: EventCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'hearing', label: 'Hearings' },
    { id: 'community', label: 'Community' },
    { id: 'library', label: 'Libraries' },
    { id: 'recreation', label: 'Recreation' },
  ];

  return (
    <section id="news" className="py-14 lg:py-20 surface-card border-b border-hairline scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial 3-Tier News Layout */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              {t.newsHeading}
            </h2>
            <p className="mt-2.5 text-base text-secondary-ink leading-relaxed">{t.newsSubheading}</p>
          </div>
          {onViewAll && (
            <button
              type="button"
              onClick={() => onViewAll('all')}
              className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap self-start sm:self-end cursor-pointer"
            >
              View all news &amp; events
            </button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Tier 1: Lead Story */}
          <article className="lg:col-span-7 flex flex-col surface-canvas border border-hairline rounded-xl overflow-hidden">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <AccessibleImage
                src={leadStory.image}
                alt={leadStory.imageAlt || leadStory.title}
                className="w-full h-full object-cover"
                fallbackLabel={leadStory.department}
              />
            </div>
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-muted-ink">
                  {leadStory.category}
                  <span aria-hidden="true"> · </span>
                  <span>{leadStory.date}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{leadStory.readTime}</span>
                </p>
                <h3 className="mt-2 font-display text-xl sm:text-2xl font-semibold text-primary-ink leading-snug">
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(leadStory)}
                    className="text-left hover:underline underline-offset-4 cursor-pointer"
                  >
                    {leadStory.title}
                  </button>
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-secondary-ink leading-relaxed">
                  {leadStory.deck}
                </p>
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(leadStory)}
                  className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
                >
                  Read announcement
                </button>
              </div>
            </div>
          </article>

          {/* Tier 2: Secondary Features */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {secondaryStories.map((story) => (
              <article
                key={story.id}
                className="flex-1 surface-canvas border border-hairline rounded-xl overflow-hidden flex flex-col sm:flex-row lg:flex-col"
              >
                <div className="sm:w-44 lg:w-full aspect-[4/3] sm:aspect-auto lg:aspect-[16/9] shrink-0 overflow-hidden">
                  <AccessibleImage
                    src={story.image}
                    alt={story.imageAlt || story.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={story.department}
                  />
                </div>
                <div className="p-5 flex flex-col justify-between flex-1">
                  <div>
                    <p className="text-xs font-medium text-muted-ink">
                      {story.category}
                      <span aria-hidden="true"> · </span>
                      <span>{story.date}</span>
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold text-primary-ink leading-snug">
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(story)}
                        className="text-left hover:underline underline-offset-4 cursor-pointer"
                      >
                        {story.title}
                      </button>
                    </h3>
                    <p className="mt-2 text-sm text-secondary-ink line-clamp-2">{story.deck}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Upcoming Public Meetings & Events */}
        <div id="events" className="mt-16 pt-12 border-t border-hairline scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-primary-ink tracking-tight">
                {t.eventsHeading}
              </h3>
              <p className="mt-1.5 text-sm text-secondary-ink">
                Every public hearing lists accessibility accommodations upfront. Download any event to your calendar.
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter county events">
              {eventTabs.map((tab) => {
                const active = eventFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setEventFilter(tab.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'btn-civic-primary border-transparent'
                        : 'surface-canvas border-hairline text-secondary-ink hover:text-primary-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {savedCalendarMsg && (
            <p
              role="status"
              aria-live="polite"
              className="mt-4 text-sm font-medium accent-text surface-subtle border border-hairline rounded-lg px-4 py-2.5"
            >
              {savedCalendarMsg}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEvents.map((evt) => (
              <article
                key={evt.id}
                className="surface-canvas border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-medium text-muted-ink tabular-nums">
                    {evt.categoryLabel}
                    <span aria-hidden="true"> · </span>
                    <span>{evt.dateDisplay}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{evt.timeDisplay}</span>
                  </p>
                  <h4 className="mt-1.5 text-base font-semibold text-primary-ink leading-snug">
                    {evt.title}
                  </h4>
                  <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">{evt.summary}</p>
                  <p className="mt-2.5 text-xs text-muted-ink flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{evt.location}</span>
                  </p>
                  <p className="mt-1 text-xs text-secondary-ink">{evt.accessibility}</p>
                </div>
                <div className="pt-3 border-t border-hairline">
                  <button
                    type="button"
                    onClick={() => {
                      downloadEventIcs(evt);
                      setSavedCalendarMsg(`Calendar invite (.ics) downloaded for "${evt.title}".`);
                    }}
                    className="inline-flex items-center gap-2 text-sm font-semibold accent-text hover:underline underline-offset-4 cursor-pointer min-h-[36px]"
                  >
                    <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                    <span>Add to calendar (.ics)</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
          {onViewAll && events.length > 4 && (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onViewAll('events')}
                className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
              >
                See all {events.length} upcoming meetings &amp; events
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-reader-title"
          onClick={() => setSelectedArticle(null)}
        >
          <article
            className="sheet-enter w-full md:max-w-2xl max-h-[90vh] surface-card border border-hairline rounded-t-2xl md:rounded-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 px-5 sm:px-6 py-3 surface-card border-b border-hairline flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted-ink">
                {selectedArticle.department} · {selectedArticle.date}
              </p>
              <div className="flex items-center gap-2">
                {onOpenArticle && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedArticle.id;
                      setSelectedArticle(null);
                      onOpenArticle(id);
                    }}
                    className="btn-civic-secondary inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    <span>Open on News page</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close article"
                  onClick={() => setSelectedArticle(null)}
                  className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-secondary-ink hover:bg-black/5 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
            {selectedArticle.image && (
              <div className="aspect-[16/9] w-full overflow-hidden">
                <AccessibleImage
                  src={selectedArticle.image}
                  alt={selectedArticle.imageAlt || selectedArticle.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={selectedArticle.department}
                />
              </div>
            )}
            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-3">
                <p className="text-xs font-medium text-muted-ink">
                  {selectedArticle.category}
                  <span aria-hidden="true"> · </span>
                  <span>{selectedArticle.readTime}</span>
                </p>
                <h3
                  id="news-reader-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink leading-tight"
                >
                  {selectedArticle.title}
                </h3>
                <p className="text-base font-medium text-secondary-ink leading-relaxed">
                  {selectedArticle.deck}
                </p>
              </div>

              <NewsShareBar article={selectedArticle} compact />

              <div className="pt-1 space-y-4 text-base text-secondary-ink leading-relaxed max-w-[65ch]">
                {selectedArticle.body.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>

              {onOpenArticle && (
                <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedArticle.id;
                      setSelectedArticle(null);
                      onOpenArticle(id);
                    }}
                    className="btn-civic-primary inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    <span>Open on News page</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(null)}
                    className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
