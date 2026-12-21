import type { CMSDepartment } from '../types/cms';

export type PortalPageGroup = 'Core Pages' | 'County Hubs' | 'Department Microsites';

export interface EditablePortalPage {
  id: string; // Firestore cms_page_layouts doc ID (matches ^[a-zA-Z0-9_-]+$)
  label: string;
  shortLabel: string;
  routeHash: string;
  group: PortalPageGroup;
  departmentId: string; // RBAC scope
  supportsHeroPhoto: boolean;
  defaultHeroKey?: string;
}

export const STATIC_EDITABLE_PAGES: EditablePortalPage[] = [
  {
    id: 'home',
    label: 'Resident Portal Home',
    shortLabel: 'Home',
    routeHash: '#top',
    group: 'Core Pages',
    departmentId: 'pio',
    supportsHeroPhoto: true,
    defaultHeroKey: 'heroCivic',
  },
  {
    id: 'news-events',
    label: 'News & Events',
    shortLabel: 'News & Events',
    routeHash: '#news-events',
    group: 'Core Pages',
    departmentId: 'pio',
    supportsHeroPhoto: false,
  },
  {
    id: 'mc311',
    label: 'MC311 Customer Service Center',
    shortLabel: 'MC311 Center',
    routeHash: '#mc311',
    group: 'Core Pages',
    departmentId: 'tebs',
    supportsHeroPhoto: false,
  },
  {
    id: 'transit',
    label: 'Transit, Ride On & Roads',
    shortLabel: 'Transit & Roads',
    routeHash: '#transit',
    group: 'County Hubs',
    departmentId: 'dot',
    supportsHeroPhoto: true,
    defaultHeroKey: 'transitBus',
  },
  {
    id: 'parks-rec',
    label: 'Libraries, Parks & Recreation',
    shortLabel: 'Parks & Libraries',
    routeHash: '#parks-rec',
    group: 'County Hubs',
    departmentId: 'rec',
    supportsHeroPhoto: true,
    defaultHeroKey: 'libraryCommunity',
  },
  {
    id: 'housing',
    label: 'Housing & Rent Support',
    shortLabel: 'Housing & Rent',
    routeHash: '#housing',
    group: 'County Hubs',
    departmentId: 'dhca',
    supportsHeroPhoto: true,
    defaultHeroKey: 'housingNeighborhood',
  },
  {
    id: 'hhs',
    label: 'Food, Health & Bills (HHS)',
    shortLabel: 'Health & Human Services',
    routeHash: '#hhs',
    group: 'County Hubs',
    departmentId: 'dhhs',
    supportsHeroPhoto: true,
    defaultHeroKey: 'hhsCommunityCare',
  },
  {
    id: 'business',
    label: 'Businesses, Jobs & Bids',
    shortLabel: 'Business & Permits',
    routeHash: '#business',
    group: 'County Hubs',
    departmentId: 'cec',
    supportsHeroPhoto: true,
    defaultHeroKey: 'businessMainstreet',
  },
  {
    id: 'voting',
    label: 'Elections & Voting',
    shortLabel: 'Voting & Elections',
    routeHash: '#voting',
    group: 'County Hubs',
    departmentId: 'boe',
    supportsHeroPhoto: true,
    defaultHeroKey: 'votingCivicCenter',
  },
  {
    id: 'alerts',
    label: 'County Status & Emergency Alerts',
    shortLabel: 'Alerts & Status',
    routeHash: '#alerts',
    group: 'County Hubs',
    departmentId: 'oemhs',
    supportsHeroPhoto: true,
    defaultHeroKey: 'heroCivic',
  },
  {
    id: 'government-hub',
    label: 'Government, Council & Open Data',
    shortLabel: 'Government & Council',
    routeHash: '#government-hub',
    group: 'County Hubs',
    departmentId: 'council',
    supportsHeroPhoto: true,
    defaultHeroKey: 'councilTownhall',
  },
];

export function buildAllEditablePages(departments: CMSDepartment[]): EditablePortalPage[] {
  const deptPages: EditablePortalPage[] = departments.map((dept) => ({
    id: `dept-${dept.id}`,
    label: `${dept.name} (${dept.abbreviation})`,
    shortLabel: dept.abbreviation,
    routeHash: `#department/${dept.id}`,
    group: 'Department Microsites',
    departmentId: dept.id,
    supportsHeroPhoto: true,
    defaultHeroKey: dept.heroImageKey,
  }));
  return [...STATIC_EDITABLE_PAGES, ...deptPages];
}

export const QUICK_PORTAL_TARGETS: { label: string; value: string }[] = [
  { label: 'MC311 Service Center', value: '#mc311' },
  { label: 'MC311: Pothole / Road Repair', value: 'mc311:Pothole or Sidewalk Repair' },
  { label: 'MC311: Missed Trash / Recycling', value: 'mc311:Missed Trash or Recycling Pickup' },
  { label: 'MC311: Tenant Rights / Code', value: 'mc311:Tenant Rights or Code Inspection' },
  { label: 'Services Directory', value: '#services' },
  { label: 'Transit, Ride On & Roads', value: '#transit' },
  { label: 'Libraries, Parks & Rec', value: '#parks-rec' },
  { label: 'Housing & Rent Support', value: '#housing' },
  { label: 'Health & Human Services', value: '#hhs' },
  { label: 'Business, Jobs & Permits', value: '#business' },
  { label: 'Voting & Elections', value: '#voting' },
  { label: 'Alerts & Operating Status', value: '#alerts' },
  { label: 'Government & Council', value: '#government-hub' },
  { label: 'News & Events', value: '#news-events' },
  { label: 'County Documents & PDFs', value: '#search?type=document' },
];
