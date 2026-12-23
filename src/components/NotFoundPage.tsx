import { useEffect, useRef } from 'react';

export function NotFoundPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus();
  }, []);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-5">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-3xl sm:text-4xl font-semibold text-primary-ink focus:outline-none"
      >
        We could not find that page
      </h1>
      <p className="text-lg text-secondary-ink leading-relaxed">
        The page may have moved, or the address may have a typo. Search for what you need, or call 311
        (240-777-0311).
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('#search')}
          className="btn-civic-primary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold cursor-pointer"
        >
          Search
        </button>
        <button
          type="button"
          onClick={() => onNavigate('#top')}
          className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold cursor-pointer"
        >
          Go to the home page
        </button>
      </div>
    </div>
  );
}
