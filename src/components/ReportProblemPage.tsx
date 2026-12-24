import { useRef, useState, type FormEvent } from 'react';
import { Copy, ExternalLink, Phone } from 'lucide-react';
import { MC311_PHONE, REPORT_PROBLEMS, STATE_ROADS } from '../data/mc311Requests';
import { REPORT_PAGE } from '../data/residentPages';
import { toolTranslator, translateToolText } from '../data/toolTranslations';
import type { TranslationPack } from '../data/translations';
import type { LanguageCode, PlaceLookupResult } from '../types/county';
import { reportText } from '../utils/reportText';
import { InternalLink, PageHeader, Section, TEXT_LINK } from './ResidentPageView';

interface ReportProblemPageProps {
  t: TranslationPack;
  language: LanguageCode;
  onNavigate: (route: string) => void;
}

type Check = { status: 'idle' | 'empty' | 'loading' | 'error' } | PlaceLookupResult;

const FIELD = 'w-full rounded-lg surface-card border border-[var(--border-strong)] px-4 py-2.5 text-base text-primary-ink';
const BUTTON = 'min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer';

/** Helps residents write a report to send themselves. Nothing here is sent to the county or saved. */
export function ReportProblemPage({ t, language, onNavigate }: ReportProblemPageProps) {
  const tr = toolTranslator(language);
  const [problemId, setProblemId] = useState('');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [check, setCheck] = useState<Check>({ status: 'idle' });
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const latestCheck = useRef(0);
  const locationRef = useRef<HTMLInputElement>(null);

  const problem = REPORT_PROBLEMS.find((p) => p.id === problemId);
  const text = problem ? reportText(problem.label, location, details) : '';

  const changeLocation = (value: string) => {
    latestCheck.current += 1; // An answer about the old address must not show for the new one.
    setLocation(value);
    setCheck({ status: 'idle' });
    setCopyState('idle');
  };

  const askForLocation = () => {
    setCheck({ status: 'empty' });
    locationRef.current?.focus();
  };

  const checkLocation = async (value: string) => {
    if (!value.trim()) return askForLocation();
    changeLocation(value);
    const request = latestCheck.current;
    setCheck({ status: 'loading' });
    let next: Check = { status: 'error' };
    try {
      const res = await fetch('/api/collection-day/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: value }),
      });
      if (res.ok) next = (await res.json()) as PlaceLookupResult;
    } catch {
      // Falls through to the error message. The resident can still use what they typed.
    }
    if (request !== latestCheck.current) return;
    if (next.status === 'found') setLocation(next.address);
    setCheck(next);
  };

  const copy = async () => {
    if (!location.trim()) return askForLocation();
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('copied');
    } catch {
      setCopyState('blocked');
    }
  };

  const callButton = (
    <a href={`tel:${MC311_PHONE.replace(/-/g, '')}`} className={`btn-civic-secondary ${BUTTON} tabular-nums`}>
      <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>311 / {MC311_PHONE}</span>
    </a>
  );

  return (
    <article className="surface-canvas">
      <PageHeader
        title={translateToolText(language, REPORT_PAGE.title)}
        summary={translateToolText(language, REPORT_PAGE.summary)}
        crumbs={[{ label: 'MC311', to: '#mc311' }]}
        homeLabel={t.mobileHome}
        navLabel={t.alertsBreadcrumb}
        onNavigate={onNavigate}
      />
      <div className="page-shell py-10 text-base text-primary-ink leading-relaxed">
        <div className="max-w-[80ch] space-y-10">
          <div className="surface-subtle border border-hairline rounded-xl p-5 space-y-2">
            <p className="font-semibold">
              {tr('If anyone is in danger, or a tree or wire is blocking a road, call 911.')}
            </p>
            <p>{tr('This site does not send reports to the county. You send yours on the county’s own site, or by calling 311.')}</p>
          </div>

          <fieldset>
            <legend className="font-display text-2xl font-semibold">{tr('1. What is the problem?')}</legend>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {REPORT_PROBLEMS.map((p) => (
                <label
                  key={p.id}
                  className="surface-card border border-[var(--border-strong)] rounded-lg min-h-[48px] px-4 py-2.5 flex items-center gap-3 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="problem"
                    value={p.id}
                    checked={problemId === p.id}
                    onChange={() => {
                      setProblemId(p.id);
                      setCopyState('idle');
                    }}
                    className="w-5 h-5 shrink-0"
                  />
                  <span>{translateToolText(language, p.label)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div aria-live="polite">
            {problem && !problem.url && (
              <Section title={tr('Report a missed pickup by phone')}>
                <p>{tr('The county does not take these online. Call 311, or 240-777-0311 from outside the county, by 7 PM and no later than 2 business days after your collection day. Leave your items at the curb.')}</p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {callButton}
                  <InternalLink to="#schedule" onNavigate={onNavigate} className={TEXT_LINK}>
                    {t.alertsTrashCheck}
                  </InternalLink>
                </div>
              </Section>
            )}
          </div>

          {problem?.url && (
            <>
              <Section title={tr('2. Where is it?')}>
                <form
                  onSubmit={(e: FormEvent) => {
                    e.preventDefault();
                    void checkLocation(location);
                  }}
                >
                  <label htmlFor="report-location" className="block font-semibold">
                    {tr('Address or nearest corner')}
                  </label>
                  <p id="report-location-hint" className="text-sm text-secondary-ink">
                    {tr('For example, 2425 Reedie Dr, or Georgia Ave & Colesville Rd.')}
                  </p>
                  <div className="mt-2 flex flex-col sm:flex-row gap-3">
                    <input
                      ref={locationRef}
                      id="report-location"
                      type="text"
                      value={location}
                      maxLength={150}
                      autoComplete="off"
                      aria-invalid={check.status === 'empty' || undefined}
                      aria-describedby="report-location-hint report-location-privacy report-location-result"
                      onChange={(e) => changeLocation(e.target.value)}
                      className={`${FIELD} min-h-[48px]`}
                    />
                    <button type="submit" className={`btn-civic-secondary ${BUTTON} shrink-0`}>
                      {tr('Check address')}
                    </button>
                  </div>
                  <p id="report-location-privacy" className="mt-2 text-sm text-secondary-ink">
                    {tr('Checking is optional. It sends the address to the county’s map service. We don’t save it.')}
                  </p>
                </form>
                <div id="report-location-result" aria-live="polite">
                  {check.status === 'loading' && <p>{tr('Checking…')}</p>}
                  {check.status === 'empty' && (
                    <p className="font-semibold">{tr('Add an address or corner so a crew can find the problem.')}</p>
                  )}
                  {check.status === 'not_found' && (
                    <p>{tr('We couldn’t find that spot. Add a house number or a cross street. You can still use what you typed.')}</p>
                  )}
                  {check.status === 'error' && (
                    <p>{tr('We can’t check addresses right now. You can still use what you typed.')}</p>
                  )}
                  {check.status === 'found' && (
                    <p>{tr('The county’s map has this location: {address}', { address: check.address })}</p>
                  )}
                  {check.status === 'choose' && (
                    <>
                      <p className="font-semibold">{tr('Which one is it?')}</p>
                      <ul className="mt-2 space-y-2">
                        {check.options.map((option) => (
                          <li key={option}>
                            <button
                              type="button"
                              onClick={() => {
                                locationRef.current?.focus();
                                void checkLocation(option);
                              }}
                              className={`btn-civic-secondary ${BUTTON} w-full !justify-start text-left`}
                            >
                              {option}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </Section>

              <Section title={tr('3. Add details (optional)')}>
                <div>
                  <label htmlFor="report-details" className="block font-semibold">
                    {tr('What should the crew know?')}
                  </label>
                  <p id="report-details-hint" className="text-sm text-secondary-ink">
                    {tr('For example, its size, which side of the street, or how long it has been there. Leave out personal details.')}
                  </p>
                  <textarea
                    id="report-details"
                    rows={3}
                    maxLength={1000}
                    value={details}
                    aria-describedby="report-details-hint"
                    onChange={(e) => {
                      setDetails(e.target.value);
                      setCopyState('idle');
                    }}
                    className={`${FIELD} mt-2`}
                  />
                </div>
              </Section>

              <Section title={tr('4. Copy your report and send it')}>
                {check.status === 'found' && check.town && (
                  <p className="font-semibold">
                    {tr('{town} may handle problems at this spot instead of the county. Check with them first.', {
                      town: check.town,
                    })}
                  </p>
                )}
                {problem.stateRoads && <p>{tr(STATE_ROADS)}</p>}
                <div className="surface-card border border-hairline rounded-xl p-5">
                  <h3 className="font-semibold">{tr('Your report')}</h3>
                  <p lang="en" className="mt-2 whitespace-pre-wrap break-words">
                    {text}
                  </p>
                  {language !== 'en' && (
                    <p className="mt-2 text-sm text-secondary-ink">
                      {tr('The labels are in English because county staff read them.')}
                    </p>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                  <button type="button" onClick={() => void copy()} className={`btn-civic-primary ${BUTTON}`}>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{tr('Copy report')}</span>
                  </button>
                  <a
                    href={problem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn-civic-secondary ${BUTTON}`}
                  >
                    <span>
                      {tr(problem.id === 'other' ? 'Find the right request on the county site' : 'Open the county form')}{' '}
                      <span className="sr-only">{t.alertsNewTab}</span>
                    </span>
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                  {callButton}
                </div>
                <p role="status" className="font-semibold">
                  {copyState === 'copied' && tr('Copied. Now open the county form and paste it in.')}
                  {copyState === 'blocked' && tr('Your browser did not allow copying. Select the text above and copy it.')}
                </p>
                <p>{tr('On the county page, select “Create Service Request” to start. Keep the request number it gives you.')}</p>
              </Section>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
