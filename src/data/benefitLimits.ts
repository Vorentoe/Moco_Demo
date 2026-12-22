/**
 * Official monthly income limits used by the Benefits Finder on the HHS page.
 *
 * Every figure is copied from the source named beside it (checked Dec 22, 2026).
 * Each table lists household sizes 1 to 8 in order, plus the amount added for each extra person.
 * When a period ends, replace the table and its period together.
 */
export interface IncomeLimitTable {
  /** Limits for household sizes 1 to 8. */
  bySize: readonly number[];
  perExtraPerson: number;
  /** Shown to residents beside the figure. */
  period: string;
  sourceUrl: string;
}

const DHS_INCOME_GUIDELINES_URL =
  'https://dhs.maryland.gov/documents/Supplemental%20Nutrition%20Assistance%20Program%20(SNAP)/October%202026%20Income%20Guidelines-%20revised%209.2026.pdf';
const MDH_MEDICAID_LIMITS_URL =
  'https://health.maryland.gov/mmcp/eligibility/Pages/incomelimits.aspx';

/**
 * SNAP: GROSS income, 200% of the federal poverty level (FPL).
 * Maryland uses broad-based categorical eligibility, so the 200% column applies to most
 * households instead of the federal 130% gross test:
 * https://www.fns.usda.gov/snap/broad-based-categorical-eligibility
 * Effective Oct 1, 2026; the federal SNAP year ends Sept 30, 2027. Benefit amounts still
 * depend on net income. Households with someone 60+ or disabled can also qualify above this
 * limit through the net income test: https://www.fns.usda.gov/snap/recipient/eligibility
 */
export const SNAP_LIMITS: IncomeLimitTable = {
  bySize: [2660, 3607, 4553, 5500, 6447, 7393, 8340, 9287],
  perExtraPerson: 947,
  period: 'Oct 1, 2026 to Sept 30, 2027',
  sourceUrl: DHS_INCOME_GUIDELINES_URL,
};

/**
 * Medicaid and MCHP: income before taxes (MAGI rules), effective Feb 1, 2026. The state
 * publishes no end date; limits change when the poverty guidelines are updated each year.
 * Does not cover people 65+, blind or disabled, who have separate income and asset limits.
 * Per-person add-on amounts: https://www.marylandhealthconnection.gov/how-to-enroll/medicaid/
 */
const MEDICAID_PERIOD = 'effective Feb 1, 2026';

export const MEDICAID_ADULT_LIMITS: IncomeLimitTable = {
  bySize: [1835, 2490, 3142, 3795, 4449, 5102, 5755, 6409],
  perExtraPerson: 654,
  period: MEDICAID_PERIOD,
  sourceUrl: MDH_MEDICAID_LIMITS_URL,
};

/** Children under 19 (MCHP). */
export const MEDICAID_CHILD_LIMITS: IncomeLimitTable = {
  bySize: [4283, 5809, 7332, 8855, 10381, 11904, 13427, 14954],
  perExtraPerson: 1526,
  period: MEDICAID_PERIOD,
  sourceUrl: MDH_MEDICAID_LIMITS_URL,
};

/**
 * Pregnant people. The state lists size 1 as "N/A" because the expected baby is counted
 * (42 CFR 435.603(b)), so look this table up with the baby included. For size 8 the Department
 * of Health lists $12,260 and Maryland Health Connection $12,280; the first fits the $1,251 step.
 */
export const MEDICAID_PREGNANT_LIMITS: IncomeLimitTable = {
  bySize: [NaN, 4763, 6011, 7260, 8511, 9760, 11009, 12260],
  perExtraPerson: 1251,
  period: MEDICAID_PERIOD,
  sourceUrl: MDH_MEDICAID_LIMITS_URL,
};

/** Energy assistance (MEAP and EUSP): gross income, 200% FPL, program year FY27. */
export const MEAP_LIMITS: IncomeLimitTable = {
  bySize: [2660, 3607, 4553, 5500, 6447, 7393, 8340, 9287],
  perExtraPerson: 947, // Up to 10 people; MEAP uses 60% of state median income from 11 up.
  period: 'July 1, 2026 to June 30, 2027',
  sourceUrl: 'https://dhs.maryland.gov/documents/OHEP/FY27-OHEP-Income-Guidelines.pdf',
};

/**
 * WIC: gross income, 185% FPL. Maryland started these limits May 29, 2026; the federal period
 * ends June 30, 2027 (91 FR 23050). An expected baby may be counted (7 CFR 246.7(d)(2)(vii)).
 */
export const WIC_LIMITS: IncomeLimitTable = {
  bySize: [2461, 3337, 4212, 5088, 5964, 6839, 7715, 8591],
  perExtraPerson: 876,
  period: 'May 29, 2026 to June 30, 2027',
  sourceUrl:
    'https://health.maryland.gov/phpa/wic/Documents/O-00%20Income%20Guidelines%20ADA_Updated%20E_S%202025%204x9.pdf',
};

export function incomeLimit(table: IncomeLimitTable, size: number): number {
  const listed = table.bySize.length;
  if (size <= listed) return table.bySize[size - 1];
  return table.bySize[listed - 1] + (size - listed) * table.perExtraPerson;
}

export interface HouseholdAnswers {
  size: number;
  monthlyIncome: number;
  hasChildUnder19: boolean;
  hasChildUnder5: boolean;
  isPregnant: boolean;
}

export interface ProgramMatch {
  name: string;
  note: string;
  limits: { label: string; amount: number }[];
  period: string;
  sourceUrl: string;
  applyLabel: string;
  applyUrl: string;
}

const MARYLAND_BENEFITS_URL = 'https://benefits.maryland.gov/home/';

/** Programs whose published income limit is at or above the household's income. */
export function findPrograms(answers: HouseholdAnswers): ProgramMatch[] {
  const { size, monthlyIncome, hasChildUnder5, isPregnant } = answers;
  const hasChild = answers.hasChildUnder19 || hasChildUnder5;
  const sizeWithBaby = isPregnant ? size + 1 : size;
  const programs: ProgramMatch[] = [];

  const snapLimit = incomeLimit(SNAP_LIMITS, size);
  if (monthlyIncome <= snapLimit) {
    programs.push({
      name: 'Food (SNAP)',
      note: 'The state sets your benefit amount after deductions such as housing costs. Some adults must also meet work rules.',
      limits: [{ label: 'Income limit before taxes', amount: snapLimit }],
      period: SNAP_LIMITS.period,
      sourceUrl: SNAP_LIMITS.sourceUrl,
      applyLabel: 'Apply for SNAP on Maryland Benefits',
      applyUrl: MARYLAND_BENEFITS_URL,
    });
  }

  const medicaidLimits = [
    { label: 'Adults 19 to 64', amount: incomeLimit(MEDICAID_ADULT_LIMITS, size), applies: true },
    {
      label: 'Children under 19 (MCHP)',
      amount: incomeLimit(MEDICAID_CHILD_LIMITS, size),
      applies: hasChild,
    },
    {
      label: 'Pregnant, counting one expected baby',
      amount: incomeLimit(MEDICAID_PREGNANT_LIMITS, sizeWithBaby),
      applies: isPregnant,
    },
  ].filter((group) => group.applies && monthlyIncome <= group.amount);
  if (medicaidLimits.length > 0) {
    programs.push({
      name: 'Health coverage (Medicaid / MCHP)',
      note: 'Only the groups listed here are within the income limit. People 65 or older, blind or disabled have different income and asset limits.',
      limits: medicaidLimits.map(({ label, amount }) => ({ label, amount })),
      period: MEDICAID_PERIOD,
      sourceUrl: MDH_MEDICAID_LIMITS_URL,
      applyLabel: 'Apply on Maryland Health Connection',
      applyUrl: 'https://www.marylandhealthconnection.gov/how-to-enroll/medicaid/',
    });
  }

  const meapLimit = incomeLimit(MEAP_LIMITS, size);
  if (monthlyIncome <= meapLimit) {
    programs.push({
      name: 'Energy & Utility Relief (MEAP)',
      note: 'Grants that help with home heating bills. The same application covers help with electric bills.',
      limits: [{ label: 'Income limit before taxes', amount: meapLimit }],
      period: MEAP_LIMITS.period,
      sourceUrl: MEAP_LIMITS.sourceUrl,
      applyLabel: 'See how to apply for energy assistance',
      applyUrl: 'https://dhs.maryland.gov/office-of-home-energy-programs/apply-energy-assistance/',
    });
  }

  const wicLimit = incomeLimit(WIC_LIMITS, sizeWithBaby);
  if ((hasChildUnder5 || isPregnant) && monthlyIncome <= wicLimit) {
    programs.push({
      name: 'WIC Nutrition Program',
      note: 'For pregnant people, new parents, infants and children under 5. A WIC clinic also checks nutritional need.',
      limits: [
        {
          label: isPregnant
            ? 'Income limit before taxes, counting one expected baby'
            : 'Income limit before taxes',
          amount: wicLimit,
        },
      ],
      period: WIC_LIMITS.period,
      sourceUrl: WIC_LIMITS.sourceUrl,
      applyLabel: 'See how to apply for WIC',
      applyUrl: 'https://health.maryland.gov/phpa/wic/Pages/wic-apply.aspx',
    });
  }

  return programs;
}
