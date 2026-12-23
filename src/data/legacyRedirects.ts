import { HOLIDAY_PAGE, RESIDENT_PAGES } from './residentPages.ts';

export interface LegacyRedirect {
  id: string;
  legacyPath: string;
  /** Route key or address on this site. */
  targetRoute: string;
  departmentId: string;
  note: string;
}

/** County addresses that already have a full replacement here. Staff can add more in the studio. */
export const LEGACY_REDIRECTS: LegacyRedirect[] = [
  {
    id: 'default-redir-tax',
    legacyPath: '/finance/taxes/credit-info',
    targetRoute: '#services',
    departmentId: 'finance',
    note: 'Legacy Finance property tax credits path',
  },
  {
    id: 'default-redir-rent',
    legacyPath: '/dhca/housing/landlordtenant',
    targetRoute: '#housing',
    departmentId: 'dhca',
    note: 'Legacy DHCA Landlord-Tenant path',
  },
  {
    id: 'default-redir-hhs',
    legacyPath: '/hhs/programindex/incomesupportsindex.html',
    targetRoute: '#hhs',
    departmentId: 'dhhs',
    note: 'Legacy DHHS benefits index',
  },
  {
    id: 'default-redir-trash',
    legacyPath: '/sws/collection',
    targetRoute: '#schedule',
    departmentId: 'dep',
    note: 'Legacy Solid Waste collection schedule',
  },
  {
    id: 'default-redir-311-how-to',
    legacyPath: '/mc311-contact-center/about-mc311/how-create-request-service',
    targetRoute: '#mc311',
    departmentId: 'tebs',
    note: 'How to make a 311 request',
  },
  ...HOLIDAY_PAGE.replaces.map(({ path, departmentId }) => ({
    id: `page-redir-holidays-${departmentId}`,
    legacyPath: path,
    targetRoute: HOLIDAY_PAGE.path,
    departmentId,
    note: HOLIDAY_PAGE.title,
  })),
  ...RESIDENT_PAGES.flatMap((page) =>
    (page.replaces ?? []).map((legacyPath, i) => ({
      id: `page-redir${page.path.replaceAll('/', '-')}${i ? `-${i}` : ''}`,
      legacyPath,
      targetRoute: page.path,
      departmentId: page.departmentId,
      note: page.title,
    })),
  ),
];
