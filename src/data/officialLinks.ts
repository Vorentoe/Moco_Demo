import { LIBRARY_HOLIDAYS_URL, RIDE_ON_HOLIDAYS_URL } from './countyHolidays';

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

/** Official county lookup. Pickup days depend on the street address, not the ZIP code. */
export const COLLECTION_DAY_LOOKUP_URL =
  'https://apps.montgomerycountymd.gov/depcollectionday/default.aspx';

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
    label: 'Report it on the county MC311 site',
    url: 'https://www.montgomerycountymd.gov/mc311-contact-center',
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
    url: 'https://www.montgomerycountymd.gov/office-emergency-management-homeland-security/get-emergency-alerts',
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
