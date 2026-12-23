/** Rent-stabilization cap for July 1, 2026 to June 30, 2027 (2.2% inflation plus 3%), in tenths of a percent. */
const CAP_TENTHS = 52;
/** Voluntary Rent Guideline, effective March 1, 2026, in tenths of a percent. */
const GUIDELINE_TENTHS = 33;

export const RENT_CAP_PCT = CAP_TENTHS / 10;
export const VOLUNTARY_PCT = GUIDELINE_TENTHS / 10;

export interface RentCheck {
  /** Dollars per month. Negative when the new rent is lower. */
  change: number;
  changePct: number;
  /** Highest new rent under the cap, rounded down to the cent so it is never over the cap itself. */
  capRent: number;
  overCap: boolean;
  guidelineRent: number;
  overGuideline: boolean;
}

const toCents = (dollars: string) => Math.round(Number(dollars.replace(/[$,\s]/g, '')) * 100);

/** Works in whole cents, so the limit shown and the verdict always agree. Null until both rents are filled in. */
export function checkRent(currentRent: string, newRent: string): RentCheck | null {
  const current = toCents(currentRent);
  const next = toCents(newRent);
  if (!(current > 0) || !(next > 0) || !Number.isFinite(current) || !Number.isFinite(next)) return null;
  const limit = (tenths: number) => Math.floor((current * (1000 + tenths)) / 1000);
  return {
    change: (next - current) / 100,
    changePct: ((next - current) / current) * 100,
    capRent: limit(CAP_TENTHS) / 100,
    overCap: next > limit(CAP_TENTHS),
    guidelineRent: limit(GUIDELINE_TENTHS) / 100,
    overGuideline: next > limit(GUIDELINE_TENTHS),
  };
}
