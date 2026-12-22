import type {
  CountyAlert,
  CountyDepartment,
  CountyEvent,
  CountyService,
  NewsItem,
} from './county';
import { DEFAULT_HUB_MEDIA_CONFIGS } from '../lib/countyMedia';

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

export interface CMSHubMedia {
  id: string;
  hubLabel: string;
  departmentId: string;
  imageKey?: string;
  imageUrl?: string;
  imageAlt: string;
  caption?: string;
  meta?: CMSMeta;
}

export type CMSPageBlockType =
  | 'callout'
  | 'photo-story'
  | 'stats-strip'
  | 'quick-links'
  | 'faq-list'
  | 'rich-text';

export type CMSPageBlockSlot = 'top' | 'bottom';

export interface CMSPageStatItem {
  value: string;
  label: string;
  note?: string;
}

export interface CMSPageLinkItem {
  title: string;
  description: string;
  actionLabel: string;
  target: string; // e.g. '#mc311', '#transit', 'mc311:Pothole or Sidewalk Repair', or 'https://...'
}

export interface CMSPageFaqItem {
  question: string;
  answer: string;
}

export interface CMSPageBlock {
  id: string;
  type: CMSPageBlockType;
  slot: CMSPageBlockSlot;
  visible: boolean;
  eyebrow?: string;
  title: string;
  body?: string;
  tone?: 'neutral' | 'notice' | 'accent';
  imageKey?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageAlign?: 'left' | 'right';
  ctaLabel?: string;
  ctaTarget?: string;
  bullets?: string[];
  stats?: CMSPageStatItem[];
  links?: CMSPageLinkItem[];
  faqs?: CMSPageFaqItem[];
}

export interface CMSPageLayout {
  id: string; // e.g. 'home', 'transit', 'parks-rec', 'mc311', 'news-events', 'dept-dot'
  pageTitle: string;
  departmentId: string;
  heroKicker?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageKey?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  heroCaption?: string;
  blocks: CMSPageBlock[];
  meta?: CMSMeta;
}

export interface CMSPageHeroOverride {
  kicker?: string;
  title?: string;
  subtitle?: string;
  imageKey?: string;
  imageUrl?: string;
  imageAlt?: string;
  caption?: string;
}

export interface CMSRevisionEntry {
  id: string;
  timestamp: string;
  editor: string;
  contentType:
    | 'alert'
    | 'news'
    | 'event'
    | 'service'
    | 'department'
    | 'redirect'
    | 'document'
    | 'hub_media'
    | 'page_layout';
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
  hubMedia: CMSHubMedia[];
  pageLayouts: CMSPageLayout[];
  revisions: CMSRevisionEntry[];
}

export function createStarterPageBlock(
  type: CMSPageBlockType,
  slot: CMSPageBlockSlot = 'top',
): CMSPageBlock {
  const id = `blk-${type}-${Date.now().toString(36)}-${Math.floor(Math.random() * 900 + 100)}`;
  switch (type) {
    case 'callout':
      return {
        id,
        type,
        slot,
        visible: true,
        eyebrow: 'Resident Update',
        title: 'Important program update or deadline',
        body: 'Share a plain-language update, seasonal deadline, or office hours notice directly on this page.',
        tone: 'notice',
        ctaLabel: 'Request help via MC311',
        ctaTarget: '#mc311',
      };
    case 'photo-story':
      return {
        id,
        type,
        slot,
        visible: true,
        eyebrow: 'Featured Program',
        title: 'Spotlight a county program or community initiative',
        body: 'Explain how residents benefit, who is eligible, and how to participate in two or three clear sentences.',
        imageKey: 'heroCivic',
        imageUrl: '',
        imageAlt: 'Montgomery County civic building and landscaped public plaza in Rockville.',
        imageAlign: 'right',
        ctaLabel: 'Explore county services',
        ctaTarget: '#services',
      };
    case 'stats-strip':
      return {
        id,
        type,
        slot,
        visible: true,
        eyebrow: 'At a Glance',
        title: 'Key numbers for residents',
        stats: [
          { value: 'Free', label: 'Language access', note: '150+ languages via MC311' },
          { value: '24/7', label: 'Online requests', note: 'Track status anytime' },
          { value: '311', label: 'Phone assistance', note: 'Mon–Fri, 7 AM – 7 PM' },
        ],
      };
    case 'quick-links':
      return {
        id,
        type,
        slot,
        visible: true,
        eyebrow: 'Quick Resources',
        title: 'Helpful links and next steps',
        links: [
          {
            title: 'Submit an MC311 request',
            description: 'Report an issue or request county assistance online in under two minutes.',
            actionLabel: 'Open MC311',
            target: '#mc311',
          },
          {
            title: 'Browse county documents & forms',
            description: 'Find accessible guides, checklists, and official county PDFs.',
            actionLabel: 'View documents',
            target: '#search?type=document',
          },
          {
            title: 'Check county alerts & status',
            description: 'Review current facility hours, weather notices, and service updates.',
            actionLabel: 'View alerts',
            target: '#alerts',
          },
        ],
      };
    case 'faq-list':
      return {
        id,
        type,
        slot,
        visible: true,
        eyebrow: 'Questions & Answers',
        title: 'Frequently asked questions',
        faqs: [
          {
            question: 'Who can use this county program or service?',
            answer:
              'Montgomery County residents, families, and local businesses can access core county programs. Call 311 or 240-777-0311 if you need help checking eligibility.',
          },
          {
            question: 'How do I request language translation or an ADA accommodation?',
            answer:
              'Free interpretation in 150+ languages, ASL interpreters, and alternate formats are available upon request through MC311 or TTY 301-251-4850.',
          },
        ],
      };
    case 'rich-text':
    default:
      return {
        id,
        type: 'rich-text',
        slot,
        visible: true,
        eyebrow: 'Resident Guide',
        title: 'What to prepare before you apply or visit',
        body: 'Use this flexible editorial block to publish step-by-step instructions, eligibility summaries, or meeting takeaways.',
        bullets: [
          'Bring a photo ID or proof of Montgomery County residency if applying in person.',
          'Check current operating status before traveling during severe weather or holidays.',
          'Contact MC311 (311 or 240-777-0311) for free assistance in your preferred language.',
        ],
      };
  }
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
      'Official explanation of the 5.2% cap for rent-stabilized units, the 3.3% voluntary guideline for exempt units, the 90-day written notice rule, and municipal exemptions.',
    // Checked Dec 22, 2026: https://www.montgomerycountymd.gov/department-housing-community-affairs/rent-stabilization
    extractedText:
      'Montgomery County Rent Stabilization Law (Bill 15-23) caps rent increases for rent-stabilized units at 5.2% from July 1, 2026 to June 30, 2027. Licensed rentals at least 23 years old are rent-stabilized unless exempt. Exempt units are not under this cap; the county strongly encourages their landlords to stay within the Voluntary Rent Guideline, 3.3% since March 1, 2026. That guideline is required for MPDUs and units under other regulatory agreements. Landlords must provide at least 90 days advance written notice of any rent increase. Rockville, Gaithersburg, and Takoma Park are not covered by the county law, so renters there should contact their city. File rent complaints with DHCA Landlord-Tenant Affairs via MC311 or 240-777-0311.',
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
    // Notice period, checked Dec 22, 2026: https://www.montgomerycountymd.gov/government/departments-agencies/department-general-services/dgs-divisions-offices/americans-disabilities-compliance-program/ada-division-i-want
    extractedText:
      'Under ADA Title II and Montgomery County Language Access Policy, residents can request free ASL interpreters, live CART captioning, large-print or Braille materials, and translation in 150+ languages for county public hearings, council meetings, recreation programs, and agency appointments. Give as much notice as you can; at least 3 business days helps. Some boards ask for 5, so check the meeting notice. Submit requests through MC311 (311 / 240-777-0311 / TTY 301-251-4850) or online at #mc311.',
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
    hubMedia: DEFAULT_HUB_MEDIA_CONFIGS.map((h) => ({
      id: h.id,
      hubLabel: h.hubLabel,
      departmentId: h.departmentId,
      imageKey: h.imageKey,
      imageUrl: '',
      imageAlt: h.imageAlt,
      caption: h.caption,
      meta: { ...baseMeta },
    })),
    pageLayouts: [],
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
