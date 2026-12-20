import type {
  CountyAlert,
  CountyDepartment,
  CountyEvent,
  CountyService,
  NewsItem,
} from './county';

export type WorkflowStatus = 'draft' | 'review' | 'published' | 'archived';

export interface CMSMeta {
  status: WorkflowStatus;
  updatedAt: string;
  updatedBy: string;
  reviewDueDate?: string; // YYYY-MM-DD
  expiresAt?: string; // YYYY-MM-DD
}

export type CMSAlert = CountyAlert & { meta?: CMSMeta };
export type CMSNewsItem = NewsItem & { meta?: CMSMeta };
export type CMSEvent = CountyEvent & { meta?: CMSMeta };
export type CMSService = CountyService & { meta?: CMSMeta };
export type CMSDepartment = CountyDepartment & { meta?: CMSMeta };

export type CMSDocumentType = 'pdf' | 'form' | 'policy' | 'media';

export interface CMSDocument {
  id: string;
  title: string;
  docType: CMSDocumentType;
  departmentId: string;
  departmentName: string;
  summary: string;
  extractedText: string;
  fileUrl?: string;
  fileName?: string;
  fileSizeLabel?: string;
  altText: string;
  wcagVerified: boolean;
  meta?: CMSMeta;
}

export interface CMSRevisionEntry {
  id: string;
  timestamp: string;
  editor: string;
  contentType: 'alert' | 'news' | 'event' | 'service' | 'department' | 'redirect' | 'document';
  title: string;
  action: string;
}

export type RedirectDisposition = 'migrate' | 'redirect' | 'archive';

export interface CMSRedirectRecord {
  id: string;
  legacyPath: string;
  targetRoute: string;
  departmentId: string;
  disposition: RedirectDisposition;
  statusCode: 301 | 302 | 410;
  note?: string;
  updatedAtLabel: string;
}

export interface CMSContentStore {
  alerts: CMSAlert[];
  news: CMSNewsItem[];
  events: CMSEvent[];
  services: CMSService[];
  departments: CMSDepartment[];
  documents: CMSDocument[];
  revisions: CMSRevisionEntry[];
}

export const CMS_STORAGE_KEY = 'moco_cms_store_v1';

export const DEFAULT_COUNTY_DOCUMENTS: CMSDocument[] = [
  {
    id: 'doc-rent-stabilization-guide',
    title: 'FY26–FY27 Montgomery County Rent Stabilization Landlord & Tenant Guide (PDF)',
    docType: 'pdf',
    departmentId: 'dhca',
    departmentName: 'Housing & Community Affairs (DHCA)',
    summary:
      'Official explanation of the 5.2% standard rent increase allowance, 3.3% qualifying landlord tier, 90-day written notice rule, and municipal exemptions.',
    extractedText:
      'Montgomery County Rent Stabilization Law (Bill 15-23) sets the annual allowable rent increase at 5.2% for most regulated rental properties for FY26-FY27 (3.3% for qualifying landlords). Landlords must provide at least 90 days advance written notice of any rent increase. Properties in Rockville, Gaithersburg, Takoma Park, and newer buildings under 23 years old may have separate municipal rules or exemptions. File rent complaints with DHCA Landlord-Tenant Affairs via MC311 or 240-777-0311.',
    fileUrl: 'https://www.montgomerycountymd.gov/DHCA/housing/landlordtenant/index.html',
    fileName: 'moco-rent-stabilization-guide-fy26-27.pdf',
    fileSizeLabel: '420 KB · PDF',
    altText: 'Montgomery County Rent Stabilization handbook cover and tenant rights summary',
    wcagVerified: true,
    meta: {
      status: 'published',
      updatedAt: 'Dec 2026',
      updatedBy: 'DHCA Policy Team',
      reviewDueDate: '2027-06-30',
    },
  },
  {
    id: 'doc-snap-medicaid-checklist',
    title: 'SNAP, Medicaid & Energy Assistance Application Document Checklist',
    docType: 'form',
    departmentId: 'dhhs',
    departmentName: 'Health & Human Services (DHHS)',
    summary:
      'Documents to gather before applying or renewing SNAP, Medicaid, WIC, or Maryland Energy Assistance Program (MEAP/OHEP) benefits.',
    extractedText:
      'Required documents for DHHS benefits applications: photo ID for head of household, proof of Montgomery County residency (lease, utility bill, or mail), proof of household income from the last 30 days (pay stubs, Social Security award letter, or employer statement), recent utility bill for OHEP/MEAP energy help, and Social Security numbers for applying household members if available. Free language interpretation in 150+ languages is available by calling 240-777-0311.',
    fileUrl: 'https://www.montgomerycountymd.gov/HHS/ProgramIndex/IncomeSupportsIndex.html',
    fileName: 'dhhs-benefits-checklist-multilingual.pdf',
    fileSizeLabel: '285 KB · Accessible PDF',
    altText: 'DHHS benefits application document checklist form in plain language',
    wcagVerified: true,
    meta: {
      status: 'published',
      updatedAt: 'Dec 2026',
      updatedBy: 'DHHS Communications',
      reviewDueDate: '2027-01-15',
    },
  },
  {
    id: 'doc-ada-accommodation-policy',
    title: 'Montgomery County ADA & Language Access Accommodation Request Policy',
    docType: 'policy',
    departmentId: 'pio',
    departmentName: 'Public Information Office & ADA Title II',
    summary:
      'How residents request ASL interpreters, CART captioning, Braille/large print documents, or multilingual translation for any county meeting or service.',
    extractedText:
      'Under ADA Title II and Montgomery County Language Access Policy, residents can request free ASL interpreters, live CART captioning, large-print or Braille materials, and translation in 150+ languages for county public hearings, council meetings, recreation programs, and agency appointments. Submit requests at least 3 business days in advance through MC311 (311 / 240-777-0311 / TTY 301-251-4850) or online at #mc311.',
    fileUrl: 'https://www.montgomerycountymd.gov/government/policies/accessibility',
    fileName: 'moco-ada-language-access-policy.pdf',
    fileSizeLabel: '190 KB · Policy PDF',
    altText: 'Accessible summary of Montgomery County ADA Title II and language access rights',
    wcagVerified: true,
    meta: {
      status: 'published',
      updatedAt: 'Dec 2026',
      updatedBy: 'ADA Compliance Office',
      reviewDueDate: '2026-12-01', // Intentionally shows one review reminder in governance dashboard
    },
  },
  {
    id: 'doc-dps-residential-permit-guide',
    title: 'Residential Deck, Solar & Renovation Building Permit Quick Guide',
    docType: 'pdf',
    departmentId: 'dps',
    departmentName: 'Permitting Services (DPS)',
    summary:
      'Step-by-step ePlans submission guide, typical review turnaround times, and inspection scheduling phone numbers.',
    extractedText:
      'Department of Permitting Services (DPS) accepts online residential permit applications through ePlans for decks, roofs, solar panels, additions, and electrical/plumbing upgrades. Fast-track residential solar and simple mechanical permits are often issued within 1 to 5 business days. Schedule inspections online or via MC311 at 240-777-0311.',
    fileUrl: 'https://www.montgomerycountymd.gov/DPS/Process/rbs/residential-building.html',
    fileName: 'dps-residential-permit-quickguide.pdf',
    fileSizeLabel: '510 KB · PDF',
    altText: 'Step-by-step flowchart for Montgomery County residential building permits',
    wcagVerified: true,
    meta: {
      status: 'published',
      updatedAt: 'Dec 2026',
      updatedBy: 'DPS Customer Support',
      reviewDueDate: '2027-04-01',
    },
  },
];

export const DEFAULT_LEGACY_REDIRECTS: CMSRedirectRecord[] = [
  {
    id: 'default-redir-tax',
    legacyPath: '/finance/taxes/credit-info',
    targetRoute: '#services',
    departmentId: 'finance',
    disposition: 'redirect',
    statusCode: 301,
    note: 'Legacy Finance property tax credits path',
    updatedAtLabel: 'Default map',
  },
  {
    id: 'default-redir-rent',
    legacyPath: '/dhca/housing/landlordtenant',
    targetRoute: '#housing',
    departmentId: 'dhca',
    disposition: 'redirect',
    statusCode: 301,
    note: 'Legacy DHCA Landlord-Tenant path',
    updatedAtLabel: 'Default map',
  },
  {
    id: 'default-redir-hhs',
    legacyPath: '/hhs/programindex/incomesupportsindex.html',
    targetRoute: '#hhs',
    departmentId: 'dhhs',
    disposition: 'redirect',
    statusCode: 301,
    note: 'Legacy DHHS benefits index',
    updatedAtLabel: 'Default map',
  },
  {
    id: 'default-redir-trash',
    legacyPath: '/sws/collection',
    targetRoute: '#schedule',
    departmentId: 'dep',
    disposition: 'redirect',
    statusCode: 301,
    note: 'Legacy Solid Waste collection schedule',
    updatedAtLabel: 'Default map',
  },
  {
    id: 'default-redir-311',
    legacyPath: '/mc311',
    targetRoute: '#mc311',
    departmentId: 'mc311',
    disposition: 'redirect',
    statusCode: 301,
    note: 'Legacy MC311 portal path',
    updatedAtLabel: 'Default map',
  },
];

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isExpiredItem(item: { meta?: CMSMeta }, today = getTodayIsoDate()): boolean {
  const exp = item.meta?.expiresAt?.trim();
  if (!exp || !/^\d{4}-\d{2}-\d{2}$/.test(exp)) return false;
  return exp < today;
}

export function isReviewOverdueItem(item: { meta?: CMSMeta }, today = getTodayIsoDate()): boolean {
  if (item.meta?.status === 'archived') return false;
  const due = item.meta?.reviewDueDate?.trim();
  if (!due || !/^\d{4}-\d{2}-\d{2}$/.test(due)) return false;
  return due < today;
}

export function isPublished(item: { meta?: CMSMeta }): boolean {
  return (!item.meta || item.meta.status === 'published') && !isExpiredItem(item);
}

export function buildDefaultCMSStore(defaults: {
  alerts: CountyAlert[];
  news: NewsItem[];
  events: CountyEvent[];
  services: CountyService[];
  departments: CountyDepartment[];
}): CMSContentStore {
  const baseMeta: CMSMeta = {
    status: 'published',
    updatedAt: 'Dec 2026',
    updatedBy: 'County Communications',
  };
  return {
    alerts: defaults.alerts.map((a) => ({
      ...a,
      meta: { ...baseMeta, reviewDueDate: '2027-01-10', expiresAt: '2027-01-31' },
    })),
    news: defaults.news.map((n) => ({ ...n, meta: { ...baseMeta } })),
    events: defaults.events.map((e) => ({ ...e, meta: { ...baseMeta } })),
    services: defaults.services.map((s) => ({ ...s, meta: { ...baseMeta } })),
    departments: defaults.departments.map((d) => ({ ...d, meta: { ...baseMeta } })),
    documents: DEFAULT_COUNTY_DOCUMENTS.map((doc) => ({ ...doc })),
    revisions: [
      {
        id: 'rev-seed-1',
        timestamp: 'Dec 20, 2026 · Initial sync',
        editor: 'Site Admin',
        contentType: 'alert',
        title: 'Upcoming Holiday Collection Slide Schedule',
        action: 'Published',
      },
    ],
  };
}
