/**
 * Every page and file on the old county site that this site still links to.
 *
 * This is the only place an old address may be written: tests/oldSiteLinks.test.ts fails if one
 * appears anywhere else, or if an entry here is no longer used. To retire a link, build what
 * `replacement` names, point the link there and delete the entry.
 */
const PAGES = 'https://www.montgomerycountymd.gov';
const FILES = 'https://assets.montgomerycountymd.gov/files';

/**
 * What has to happen before the link can go.
 * - content: publish the content on this site.
 * - file: move the PDF to storage this site controls, or make it a web page.
 * - source: a page here covers it. Keep the credit until the department confirms the facts.
 * - news: the county publishes here first, or provides a feed.
 * - adoption: the county adopts this site.
 */
export type OldSiteStep = 'content' | 'file' | 'source' | 'news' | 'adoption';

export interface OldSiteLink {
  url: string;
  step: OldSiteStep;
  /** Address here that will replace it, or a description when none is decided. It may not exist yet. */
  replacement: string;
  /** Proposed owner: a department id, or `pio` for the Public Information Office. */
  owner: string;
}

export const OLD_SITE_LINKS = {
  // Wait for the county to adopt this site
  home: {
    url: PAGES,
    step: 'adoption', replacement: '/', owner: 'pio',
  },
  accessibilityPolicy: {
    url: `${PAGES}/government/policies/accessibility`,
    step: 'adoption', replacement: 'Accessibility policy on this site', owner: 'pio',
  },
  privacyPolicy: {
    url: `${PAGES}/government/policies/privacy-policy`,
    step: 'adoption', replacement: 'Privacy policy on this site', owner: 'pio',
  },
  // Services
  alertSignup: {
    url: `${PAGES}/office-emergency-management-homeland-security/get-emergency-alerts`,
    step: 'source', replacement: '/alerts/sign-up', owner: 'oemhs',
  },
  alertTranslations: {
    url: `${PAGES}/office-emergency-management-homeland-security/get-emergency-alerts/alert-montgomery-translations`,
    step: 'content', replacement: '/alerts', owner: 'oemhs',
  },
  foodHelp: {
    url: `${PAGES}/office-food-systems-resilience/food-assistance`,
    step: 'content', replacement: '/health/food', owner: 'dhhs',
  },
  benefitsOffices: {
    url: `${PAGES}/department-health-human-services/about-us/social-services-office`,
    step: 'source', replacement: '/health/benefits', owner: 'dhhs',
  },
  evictionHelp: {
    url: `${PAGES}/department-health-human-services/about-us/services-end-prevent-homelessness/housing-stabilization-services`,
    step: 'source', replacement: '/housing/rent-help', owner: 'dhhs',
  },
  landlordTenantOffice: {
    url: `${PAGES}/department-housing-community-affairs/information-renters/office-landlord-tenant-affairs`,
    step: 'source', replacement: '/housing/tenant-rights', owner: 'dhca',
  },
  libraryLocations: {
    url: `${PAGES}/montgomery-county-public-libraries/library-locations`,
    step: 'source', replacement: '/libraries', owner: 'mcpl',
  },
  gilchristCenter: {
    url: `${PAGES}/community-engagement-cluster/gilchrist-immigrant-resource-center`,
    step: 'source', replacement: '/immigrants', owner: 'gilchrist',
  },
  recycleAtHome: {
    url: `${PAGES}/department-environmental-protection/trash-recycling-yard-trim/waste-reduction-reuse-recycling-programs/recycle-home`,
    step: 'source', replacement: '/trash/recycling', owner: 'dep',
  },
  bulkPickup: {
    url: `${PAGES}/bulk-trash-pick-request`,
    step: 'source', replacement: '/trash/bulk-pickup', owner: 'dep',
  },
  propertyTax: {
    url: `${PAGES}/department-finance/taxes/county-taxes-tax-information/frequently-asked-questions`,
    step: 'source', replacement: '/taxes/property-tax', owner: 'finance',
  },
  animalServices: {
    url: `${PAGES}/animal-services-adoption-center`,
    step: 'source', replacement: '/pets', owner: 'mcasac',
  },
  affordableHomes: {
    url: `${PAGES}/department-housing-community-affairs/moderately-priced-dwelling-units-mpdus`,
    step: 'source', replacement: '/housing/affordable-homes', owner: 'dhca',
  },
  // Current vacancies, updated every few days
  affordableHomeListings: {
    url: `${PAGES}/department-housing-community-affairs/moderately-priced-dwelling-units-mpdus/mpdu-workforce-housing-updates`,
    step: 'news', replacement: '/housing/affordable-homes', owner: 'dhca',
  },
  housingCode: {
    url: `${PAGES}/department-housing-community-affairs/dhca-code-enforcement`,
    step: 'source', replacement: '/housing/report-a-problem', owner: 'dhca',
  },
  consumerComplaints: {
    url: `${PAGES}/office-consumer-protection`,
    step: 'source', replacement: '/safety/consumer-complaints', owner: 'ocp',
  },
  businessPermits: {
    url: `${PAGES}/businesses/permits-licenses-regulations`,
    step: 'content', replacement: '/business', owner: 'dps',
  },
  // Roads
  snowRemoval: {
    url: `${PAGES}/department-transportation/services/montgomery-countys-winter-storm-information-portal/frequently-asked-snow-removal-questions`,
    step: 'source', replacement: '/roads/snow', owner: 'dot',
  },
  // Address lookup and live plow status
  snowStatus: {
    url: `${PAGES}/department-transportation/services/montgomery-countys-winter-storm-information-portal/check-snow-removal-status`,
    step: 'content', replacement: '/roads/snow', owner: 'dot',
  },
  streetTrees: {
    url: `${PAGES}/department-transportation/services/request-roadside-tree-services-dhs`,
    step: 'source', replacement: '/roads/trees', owner: 'dot',
  },
  streetlights: {
    url: `${PAGES}/department-transportation/about-mcdot/divisions/division-traffic-engineering-operations-teo/teo-programs-services/teo-streetlights`,
    step: 'source', replacement: '/roads/lights-signals-signs', owner: 'dot',
  },
  speedHumps: {
    url: `${PAGES}/speed-humps-residential-roads`,
    step: 'source', replacement: '/roads/speeding', owner: 'dot',
  },
  // Ride On and parking
  rideOnRoutes: {
    url: `${PAGES}/department-transportation/ride-montgomery-county/routes-schedules-ride`,
    step: 'content', replacement: '/ride-on/routes', owner: 'dot',
  },
  holidayBusTimes: {
    url: `${PAGES}/department-transportation/about-mcdot/divisions/transit-services/special-holiday-schedules`,
    step: 'content', replacement: '/ride-on/routes', owner: 'dot',
  },
  rideOnFares: {
    url: `${PAGES}/department-transportation/ride-montgomery-county/fares-ride`,
    step: 'source', replacement: '/ride-on/fares', owner: 'dot',
  },
  rideOnDelays: {
    url: `${PAGES}/department-transportation/ride-montgomery-county/delays-detours-news`,
    step: 'content', replacement: '/alerts', owner: 'dot',
  },
  parkingList: {
    url: `${PAGES}/department-transportation/drive-park`,
    step: 'source', replacement: '/parking/rates-and-permits', owner: 'dot',
  },
  route1Source: {
    url: `${PAGES}/department-transportation/ride-montgomery-county/routes-schedules-ride/ride-route-1`,
    step: 'source', replacement: '/ride-on/routes/1', owner: 'dot',
  },
  route55Source: {
    url: `${PAGES}/department-transportation/ride-montgomery-county/routes-schedules-ride/ride-route-55`,
    step: 'source', replacement: '/ride-on/routes/55', owner: 'dot',
  },
  waverlyGarageSource: {
    url: `${PAGES}/department-transportation/drive-park/bethesda/waverly-garage-garage-47`,
    step: 'source', replacement: '/parking/waverly-garage', owner: 'dot',
  },
  route1Timetable: {
    url: `${FILES}/2026-08/dot-transit-route01-timetable-26s3_0.pdf`,
    step: 'file', replacement: '/ride-on/routes/1', owner: 'dot',
  },
  route55TimetableOld: {
    url: `${FILES}/2026-05/W_55+Line+Guide_251126_autotag.pdf`,
    step: 'file', replacement: '/ride-on/routes/55', owner: 'dot',
  },
  route55TimetableNew: {
    url: `${FILES}/2026-12/dot-transit-route055-timetable-27s1_remediated.pdf`,
    step: 'file', replacement: '/ride-on/routes/55', owner: 'dot',
  },
  // Home permits
  residentialPermits: {
    url: `${PAGES}/department-permitting-services/all-permits/residential-permits`,
    step: 'content', replacement: '/permits/home-projects', owner: 'dps',
  },
  permitFees: {
    url: `${PAGES}/department-permitting-services/fees/residential-building-fees`,
    step: 'source', replacement: '/permits/status-inspections-fees', owner: 'dps',
  },
  deckPermitSource: {
    url: `${PAGES}/department-permitting-services/all-permits/residential-permits/residential-decks-permit-process`,
    step: 'source', replacement: '/permits/home-projects/deck', owner: 'dps',
  },
  fencePermitSource: {
    url: `${PAGES}/department-permitting-services/all-permits/residential-permits/residential-fence-permit-process`,
    step: 'source', replacement: '/permits/home-projects/fence', owner: 'dps',
  },
  deckDetails: {
    url: `${FILES}/2026-04/MCResidentialDeckDetails.pdf`,
    step: 'file', replacement: '/permits/home-projects/deck', owner: 'dps',
  },
  deckInspections: {
    url: `${FILES}/2026-04/ResidentialDeckInspections.pdf`,
    step: 'file', replacement: '/permits/home-projects/deck', owner: 'dps',
  },
  // News and events
  calendar: {
    url: `${PAGES}/calendar`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  newsRideOnChanges: {
    url: `${PAGES}/news/ride-bus-service-changes-begin-sunday-jan-10`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  newsMcGeeLibrary: {
    url: `${PAGES}/news/montgomery-county-public-libraries-temporarily-close-brigadier-general-charles-e-mcgee-library-renovations-beginning-friday-jan-8-1`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  newsCouncilHearings: {
    url: `${PAGES}/news/montgomery-county-council-hold-public-hearings-jan-12-19-20-2027`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  newsCareAccess: {
    url: `${PAGES}/news/montgomery-county-announces-10-year-care-access-navigation-partnership`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  newsWinterReading: {
    url: `${PAGES}/news/montgomery-county-public-libraries-launches-2027-winter-reading-marathon`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  eventTaiChi: {
    url: `${PAGES}/calendar?event=194808463`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  eventCampsFair: {
    url: `${PAGES}/calendar?event=215644064`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  eventBenefits: {
    url: `${PAGES}/calendar?event=179784794`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  eventEnglish: {
    url: `${PAGES}/calendar?event=182867016`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  eventMlk: {
    url: `${PAGES}/office-human-rights/education-community-outreach/2027-dr-martin-luther-king-jr-holiday-observance-birthday-celebration`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
  eventBudgetLab: {
    url: `${PAGES}/public-budget-lab-montgomery-county-md`,
    step: 'news', replacement: '/news-events', owner: 'pio',
  },
} satisfies Record<string, OldSiteLink>;

export const oldSiteUrl = (key: keyof typeof OLD_SITE_LINKS): string => OLD_SITE_LINKS[key].url;
