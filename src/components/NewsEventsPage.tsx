import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CalendarPlus, MapPin, Search, X } from 'lucide-react';
import type { CountyEvent, EventCategory, NewsItem } from '../types/county';
import { AccessibleImage } from './AccessibleImage';

interface NewsEventsPageProps {
  news: NewsItem[];
  events: CountyEvent[];
  initialTab?: 'all' | 'news' | 'events';
  onGoHome: () => void;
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

const NEWS_CATEGORIES = [
  'All',
  'Transportation',
  'Health & Social',
  'Libraries & Education',
  'Environment',
  'Government',
];

const EVENT_TABS: { id: EventCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'hearing', label: 'Public Hearings' },
  { id: 'community', label: 'Community' },
  { id: 'library', label: 'Libraries' },
  { id: 'recreation', label: 'Recreation' },
];

export function NewsEventsPage({
  news,
  events,
  initialTab = 'all',
  onGoHome,
}: NewsEventsPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<'all' | 'news' | 'events'>(initialTab);
  const [query, setQuery] = useState('');
  const [newsCat, setNewsCat] = useState('All');
  const [eventCat, setEventCat] = useState<EventCategory>('all');
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [savedCalendarMsg, setSavedCalendarMsg] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    setView(initialTab);
  }, [initialTab]);

  const filteredNews = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news.filter((item) => {
      if (newsCat !== 'All' && item.category !== newsCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.deck.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      );
    });
  }, [news, newsCat, query]);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((evt) => {
      if (eventCat !== 'all' && evt.category !== eventCat) return false;
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.summary.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q)
      );
    });
  }, [events, eventCat, query]);

  return (
    <div className="surface-canvas">
      {/* Header Band */}
      <section className="surface-card border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs sm:text-sm text-muted-ink"
            >
              <button
                type="button"
                onClick={onGoHome}
                className="hover:text-primary-ink underline-offset-4 hover:underline cursor-pointer min-h-[36px] inline-flex items-center"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-primary-ink font-medium">News &amp; Events</span>
            </nav>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-semibold accent-text hover:underline underline-offset-4 min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to home</span>
            </button>
          </div>

          <div className="mt-5 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                News &amp; Events
              </h1>
              <p className="mt-3 text-base sm:text-lg text-secondary-ink leading-relaxed">
                Official announcements, seasonal service updates, accessible public hearings, and
                community clinics across Montgomery County.
              </p>
            </div>

            <div className="relative w-full lg:w-80">
              <label htmlFor="news-events-search" className="sr-only">
                Search news and events
              </label>
              <Search
                className="w-4 h-4 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="news-events-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search news or events"
                className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              />
            </div>
          </div>

          <div
            role="tablist"
            aria-label="View news or events"
            className="mt-7 flex gap-2 overflow-x-auto pb-1"
          >
            {(
              [
                { id: 'all', label: `All (${news.length + events.length})` },
                { id: 'news', label: `News (${news.length})` },
                { id: 'events', label: `Upcoming events (${events.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={view === tab.id}
                onClick={() => setView(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold border whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  view === tab.id
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-canvas border-hairline text-secondary-ink hover:text-primary-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
        {/* News Section */}
        {(view === 'all' || view === 'news') && (
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
                County News &amp; Announcements
              </h2>
              <div className="flex gap-2 overflow-x-auto pb-1 md:flex-wrap">
                {NEWS_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={newsCat === cat}
                    onClick={() => setNewsCat(cat)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                      newsCat === cat
                        ? 'btn-civic-primary border-transparent'
                        : 'surface-card border-hairline text-secondary-ink hover:text-primary-ink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredNews.length === 0 ? (
              <div className="surface-card border border-hairline rounded-xl p-8 text-center text-sm text-secondary-ink">
                No news announcements match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredNews.map((story) => (
                  <article
                    key={story.id}
                    className="surface-card border border-hairline rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {story.image && (
                        <div className="aspect-[16/10] w-full overflow-hidden border-b border-hairline">
                          <AccessibleImage
                            src={story.image}
                            alt={story.imageAlt || story.title}
                            className="w-full h-full object-cover"
                            fallbackLabel={story.department}
                          />
                        </div>
                      )}
                      <div className="p-5 space-y-2">
                        <p className="text-xs font-medium text-muted-ink">
                          {story.category} · {story.date} · {story.readTime}
                        </p>
                        <h3 className="text-lg font-semibold text-primary-ink leading-snug">
                          <button
                            type="button"
                            onClick={() => setSelectedArticle(story)}
                            className="text-left hover:underline underline-offset-4 cursor-pointer"
                          >
                            {story.title}
                          </button>
                        </h3>
                        <p className="text-sm text-secondary-ink leading-relaxed">{story.deck}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 pt-2">
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(story)}
                        className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
                      >
                        Read full release
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Events Section */}
        {(view === 'all' || view === 'events') && (
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
                  Upcoming Meetings &amp; Events
                </h2>
                <p className="mt-1 text-sm text-secondary-ink">
                  Every listing includes accessibility details upfront. Download any event as an
                  .ics calendar invite.
                </p>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 md:flex-wrap">
                {EVENT_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={eventCat === tab.id}
                    onClick={() => setEventCat(tab.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                      eventCat === tab.id
                        ? 'btn-civic-primary border-transparent'
                        : 'surface-card border-hairline text-secondary-ink hover:text-primary-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {savedCalendarMsg && (
              <p
                role="status"
                aria-live="polite"
                className="text-sm font-medium accent-text surface-card border border-hairline rounded-lg px-4 py-2.5"
              >
                {savedCalendarMsg}
              </p>
            )}

            {filteredEvents.length === 0 ? (
              <div className="surface-card border border-hairline rounded-xl p-8 text-center text-sm text-secondary-ink">
                No upcoming events match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEvents.map((evt) => (
                  <article
                    key={evt.id}
                    className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-medium text-muted-ink tabular-nums">
                        {evt.categoryLabel} · {evt.dateDisplay} · {evt.timeDisplay}
                      </p>
                      <h3 className="mt-1.5 text-base font-semibold text-primary-ink leading-snug">
                        {evt.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
                        {evt.summary}
                      </p>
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
            )}
          </section>
        )}
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-page-reader-title"
          onClick={() => setSelectedArticle(null)}
        >
          <article
            className="sheet-enter w-full md:max-w-2xl max-h-[90vh] surface-card border border-hairline rounded-t-2xl md:rounded-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 px-5 sm:px-6 py-3.5 surface-card border-b border-hairline flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-muted-ink">
                {selectedArticle.department} · {selectedArticle.date}
              </p>
              <button
                type="button"
                aria-label="Close article"
                onClick={() => setSelectedArticle(null)}
                className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-secondary-ink hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            {selectedArticle.image && (
              <div className="aspect-[16/9] w-full overflow-hidden">
                <AccessibleImage
                  src={selectedArticle.image}
                  alt={selectedArticle.imageAlt || selectedArticle.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-6 sm:p-8 space-y-4">
              <h3
                id="news-page-reader-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink leading-tight"
              >
                {selectedArticle.title}
              </h3>
              <p className="text-base font-medium text-secondary-ink leading-relaxed">
                {selectedArticle.deck}
              </p>
              <div className="pt-2 space-y-4 text-base text-secondary-ink leading-relaxed max-w-[65ch]">
                {selectedArticle.body.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
