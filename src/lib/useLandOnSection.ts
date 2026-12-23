import { useEffect, type RefObject } from 'react';

/** A section to open inside a page, such as `rent` in `#housing/rent`. */
export interface PageSection {
  id: string;
}

const SECTION_ROUTE = /^#(housing|hhs)\/([a-z-]+)$/;

export function parseSectionRoute(
  hash: string,
): { page: 'housing' | 'hhs'; section: PageSection } | null {
  const match = hash.match(SECTION_ROUTE);
  return match ? { page: match[1] as 'housing' | 'hhs', section: { id: match[2] } } : null;
}

/** Moves scroll and keyboard focus to the requested section, or to the top of the page. */
export function useLandOnSection(
  section: PageSection | null | undefined,
  pageHeadingRef: RefObject<HTMLHeadingElement | null>,
) {
  useEffect(() => {
    const target = section ? document.getElementById(section.id) : null;
    if (!target) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      pageHeadingRef.current?.focus();
      return;
    }
    const heading = target.querySelector<HTMLElement>('h2, h3');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });

    // Images loading or a scroll already in progress can move the section after we land on it,
    // so line it up again shortly after, unless the resident has started using the page.
    const align = () => target.scrollIntoView({ behavior: 'instant', block: 'start' });
    align();
    const timers = [100, 400, 900].map((ms) => window.setTimeout(align, ms));
    const stop = () => timers.forEach((timer) => window.clearTimeout(timer));
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    inputs.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    return () => {
      stop();
      inputs.forEach((type) => window.removeEventListener(type, stop));
    };
  }, [section, pageHeadingRef]);
}
