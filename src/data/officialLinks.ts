import { LIBRARY_HOLIDAYS_URL, RIDE_ON_HOLIDAYS_URL } from './countyHolidays.ts';

export interface OfficialLink {
  label: string;
  url: string;
}

export const COUNTY_HOLIDAY_SOURCES: OfficialLink[] = [
  { label: 'Libraries', url: LIBRARY_HOLIDAYS_URL },
  { label: 'Ride On', url: RIDE_ON_HOLIDAYS_URL },
  {
    label: 'Trash and recycling',
    url: 'https://www.montgomerycountymd.gov/department-environmental-protection/trash-recycling-yard-trim/holiday-slide-schedule-residential-recycling-trash-collections-shady-grove-transfer-station-recycling-center',
  },
];

/** National Weather Service forecast and hazards for central and southeast Montgomery County. */
export const WEATHER_ALERTS_URL = 'https://forecast.weather.gov/MapClick.php?zoneid=MDZ504';

/** County emergency alerts: register or log in, and read current alerts in other languages. Checked Dec 22, 2026. */
export const ALERT_MONTGOMERY_URL =
  'https://www.montgomerycountymd.gov/office-emergency-management-homeland-security/get-emergency-alerts';
export const ALERT_MONTGOMERY_TRANSLATIONS_URL = `${ALERT_MONTGOMERY_URL}/alert-montgomery-translations`;

/** Official county map that finds council districts by street address. */
export const COUNCILMEMBER_LOOKUP_URL =
  'https://mcgov-gis.maps.arcgis.com/apps/instant/lookup/index.html?appid=b57d3f11b2b847c5a7342e73f5079e98';

/** Official county lookup. Pickup days depend on the street address, not the ZIP code. */
export const COLLECTION_DAY_LOOKUP_URL =
  'https://apps.montgomerycountymd.gov/depcollectionday/default.aspx';

/** County form for bulk trash and scrap metal pickups. Checked Dec 22, 2026. */
export const BULK_PICKUP_REQUEST_URL = 'https://www.montgomerycountymd.gov/bulk-trash-pick-request';

/**
 * The county takes missed pickup reports by phone. Checked Dec 22, 2026:
 * https://www.montgomerycountymd.gov/department-environmental-protection/trash-recycling-yard-trim/waste-reduction-reuse-recycling-programs/recycle-home/how-report-recyclingtrash-service-complaints
 */
export const MISSED_PICKUP_PHONE = '240-777-0311';

/** Services whose main request is made by phone, keyed by service id. */
export const OFFICIAL_SERVICE_PHONES: Record<string, { label: string; phone: string }> = {
  'trash-recycling': {
    label: `Report missed pickup: ${MISSED_PICKUP_PHONE}`,
    phone: MISSED_PICKUP_PHONE,
  },
};

/** Walk-in food sites, provider map, hot meals and home delivery. Checked Dec 22, 2026. */
export const FOOD_ASSISTANCE_LINK: OfficialLink = {
  label: 'Find food on the county site',
  url: 'https://www.montgomerycountymd.gov/office-food-systems-resilience/food-assistance',
};

/**
 * Where residents complete each service, keyed by service id.
 * Kept apart from the service records so the links also apply to services loaded from the CMS.
 */
export const OFFICIAL_SERVICE_LINKS: Record<string, OfficialLink> = {
  'property-tax': {
    label: 'View or pay your tax bill',
    url: 'https://apps.montgomerycountymd.gov/realpropertytax/default.aspx',
  },
  'parking-ticket': {
    label: 'Pay your parking ticket',
    url: 'https://www.montgomerycountymd.gov/department-transportation/about-mcdot/divisions/division-parking-management-dpm/parking-ticket-payment',
  },
  'trash-recycling': {
    label: 'Find your pickup day by address',
    url: COLLECTION_DAY_LOOKUP_URL,
  },
  'pothole-road': {
    label: 'Report a pothole on the county site',
    url: 'https://www3.montgomerycountymd.gov/311/SolutionView.aspx?SolutionId=1-234ONR',
  },
  'ride-on-transit': {
    label: 'See routes and schedules',
    url: 'https://www.montgomerycountymd.gov/department-transportation/ride-montgomery-county/routes-schedules-ride',
  },
  'health-assistance': {
    label: 'Apply on the Maryland Benefits site',
    url: 'https://benefits.maryland.gov/home/',
  },
  'housing-tenant': {
    label: 'File a housing complaint',
    url: 'https://www.montgomerycountymd.gov/department-housing-community-affairs/make-dhca-complaint',
  },
  'library-card': {
    label: 'Apply for a library card',
    url: 'https://mcpl.aspendiscovery.org/apply',
  },
  'recreation-parks': {
    label: 'Register on ActiveMONTGOMERY',
    url: 'https://mdmontgomeryctyweb.myvscloud.com/webtrac/web/splash.html',
  },
  'building-permits': {
    label: 'Open permit eServices',
    url: 'https://www.montgomerycountymd.gov/department-permitting-services/about-us/eservices',
  },
  'business-license': {
    label: 'Find permits and licenses',
    url: 'https://www.montgomerycountymd.gov/businesses/permits-licenses-regulations',
  },
  'county-jobs': {
    label: 'Search jobs and apply',
    url: 'https://www.governmentjobs.com/careers/montgomerycountymd',
  },
  'alert-montgomery': {
    label: 'Sign up for emergency alerts',
    url: ALERT_MONTGOMERY_URL,
  },
  'gilchrist-center': {
    label: 'Visit the Gilchrist Center site',
    url: 'https://www.montgomerycountymd.gov/community-engagement-cluster/gilchrist-immigrant-resource-center',
  },
  'facility-rental': {
    label: 'Reserve on ActiveMONTGOMERY',
    url: 'https://mdmontgomeryctyweb.myvscloud.com/webtrac/web/splash.html',
  },
};

export const COUNTY_CALENDAR_URL = 'https://www.montgomerycountymd.gov/calendar';

/** County announcement behind each built-in news item, keyed by news id. */
export const OFFICIAL_NEWS_LINKS: Record<string, string> = {
  'news-ride-on-changes-jan-2027':
    'https://www.montgomerycountymd.gov/news/ride-bus-service-changes-begin-sunday-jan-10',
  'news-mcgee-library-closing':
    'https://www.montgomerycountymd.gov/news/montgomery-county-public-libraries-temporarily-close-brigadier-general-charles-e-mcgee-library-renovations-beginning-friday-jan-8-1',
  'news-council-hearings-jan-2027':
    'https://www.montgomerycountymd.gov/news/montgomery-county-council-hold-public-hearings-jan-12-19-20-2027',
  'news-care-access-navigation':
    'https://www.montgomerycountymd.gov/news/montgomery-county-announces-10-year-care-access-navigation-partnership',
  'news-winter-reading-2027':
    'https://www.montgomerycountymd.gov/news/montgomery-county-public-libraries-launches-2027-winter-reading-marathon',
};

/** County page for each built-in event, keyed by event id. */
export const OFFICIAL_EVENT_LINKS: Record<string, string> = {
  'evt-tai-chi-white-oak':
    'https://www.montgomerycountymd.gov/calendar?event=194808463',
  'evt-summer-camps-fair':
    'https://www.montgomerycountymd.gov/calendar?event=215644064',
  'evt-benefits-appointments':
    'https://www.montgomerycountymd.gov/calendar?event=179784794',
  'evt-english-conversation':
    'https://www.montgomerycountymd.gov/calendar?event=182867016',
  'evt-mlk-celebration':
    'https://www.montgomerycountymd.gov/office-human-rights/education-community-outreach/2027-dr-martin-luther-king-jr-holiday-observance-birthday-celebration',
  'evt-workshop-east-county':
    'https://www.montgomerycountymd.gov/public-budget-lab-montgomery-county-md',
  'evt-friendship-heights-hearing':
    'https://www.montgomerycountymd.gov/news/montgomery-county-council-hold-public-hearings-jan-12-19-20-2027',
  'evt-workshop-gaithersburg':
    'https://www.montgomerycountymd.gov/public-budget-lab-montgomery-county-md',
  'evt-workshop-silver-spring':
    'https://www.montgomerycountymd.gov/public-budget-lab-montgomery-county-md',
};

/** Full official list of locations and hours, keyed by department id. */
export const OFFICIAL_LOCATION_LINKS: Record<string, { label: string; url: string }> = {
  mcpl: {
    label: 'See hours for every library branch',
    url: 'https://www.montgomerycountymd.gov/montgomery-county-public-libraries/library-locations',
  },
};
