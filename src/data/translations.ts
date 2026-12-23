import type { LanguageCode, Weekday } from '../types/county';

export interface TranslationPack {
  langName: string;
  skipToContent: string;
  conceptLabel: string;
  conceptNotice: string;
  conceptVisitOfficial: string;
  conceptRegion: string;
  pageInEnglish: string;
  pageToolsTranslated: string;
  searchTry: string;
  searchTryRent: string;
  searchTryTrash: string;
  searchTryBus: string;
  searchTryMedicaid: string;
  heroCaption: string;
  pickupNoticeTitle: string;
  pickupNoticeFriday: string;
  pickupNoticeFrom: string;
  pickupNoticeAction: string;
  scheduleEmpty: string;
  guideButton: string;
  guideTitle: string;
  guideSubtitle: string;
  guideRestart: string;
  guideClose: string;
  guideSafety: string;
  guideIntroTitle: string;
  guideIntro: string;
  guideTry: string;
  guideInput: string;
  guideSend: string;
  navServices: string;
  navBusinesses: string;
  navDepartments: string;
  navNews: string;
  navGovernment: string;
  navSearch: string;
  callMc311: string;
  a11yLabel: string;
  displayButton: string;
  languageLabel: string;
  textSizeLabel: string;
  highContrast: string;
  readableSpacing: string;
  reducedMotion: string;
  savedServices: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  searchButton: string;
  searchAria: string;
  popularTasks: string;
  noResults: string;
  toolsHeading: string;
  toolsSubheading: string;
  toolPickupTitle: string;
  toolPickupMeta: string;
  toolBenefitsTitle: string;
  toolBenefitsMeta: string;
  toolRentTitle: string;
  toolRentMeta: string;
  toolMedicaidTitle: string;
  toolMedicaidMeta: string;
  toolComplaintTitle: string;
  toolComplaintMeta: string;
  toolStatusTitle: string;
  toolStatusMeta: string;
  toolCouncilTitle: string;
  toolCouncilMeta: string;
  hubsHeading: string;
  hubHhsTitle: string;
  hubHhsMeta: string;
  hubHousingTitle: string;
  hubHousingMeta: string;
  hubBusinessTitle: string;
  hubBusinessMeta: string;
  hubTransitTitle: string;
  hubTransitMeta: string;
  hubParksTitle: string;
  hubParksMeta: string;
  hubAlertsTitle: string;
  hubAlertsMeta: string;
  hubVotingTitle: string;
  hubVotingMeta: string;
  hubGovTitle: string;
  hubGovMeta: string;
  servicesHeading: string;
  servicesSubheading: string;
  filterAll: string;
  filterPayments: string;
  filterProperty: string;
  filterTransit: string;
  filterHealth: string;
  filterParks: string;
  filterBusiness: string;
  filterJobs: string;
  scheduleHeading: string;
  scheduleSubheading: string;
  scheduleOfficialBtn: string;
  scheduleGoodToKnow: string;
  scheduleCityNote: string;
  scheduleSetOutNote: string;
  scheduleDropOffNote: string;
  scheduleReportMissed: string;
  scheduleMissedNote: string;
  scheduleBulk: string;
  scheduleAddressLabel: string;
  scheduleAddressHint: string;
  scheduleSubmit: string;
  scheduleLoading: string;
  scheduleRecycling: string;
  scheduleTrash: string;
  scheduleNext: string;
  scheduleMoved: string;
  schedulePrivate: string;
  scheduleNoRecycling: string;
  scheduleEligible: string;
  scheduleTown: string;
  scheduleTownLink: string;
  scheduleNoService: string;
  scheduleChoose: string;
  scheduleNotFound: string;
  scheduleError: string;
  schedulePrivacy: string;
  scheduleDays: Record<Weekday, string>;
  weatherUntil: string;
  weatherFromUntil: string;
  weatherDetails: string;
  weatherMore: string;
  weatherDismiss: string;
  alertsTitle: string;
  alertsSubtitle: string;
  alertsBreadcrumb: string;
  alertsBackHome: string;
  alertsHeroAlt: string;
  alertsHeroFallback: string;
  alertsHeroCaption: string;
  alertsNewTab: string;
  alertsWeatherHeading: string;
  alertsWeatherEnglishNote: string;
  alertsWeatherUntil: string;
  alertsWeatherFromUntil: string;
  alertsWeatherWhatToDo: string;
  alertsWeatherFullDetails: string;
  alertsWeatherLoading: string;
  alertsWeatherError: string;
  alertsWeatherNone: string;
  alertsWeatherChecked: string;
  alertsWeatherLink: string;
  alertsScheduleHeading: string;
  alertsOemhs: string;
  alertsScheduleAdvisory: string;
  alertsScheduleConfirm: string;
  alertsComingUp: string;
  alertsViewDetails: string;
  alertsDetailsFor: string;
  alertsHolidaySources: string;
  alertsOffices: string;
  alertsOfficesDetail: string;
  alertsRideOn: string;
  alertsRideOnDetail: string;
  alertsLibraries: string;
  alertsLibrariesDetail: string;
  alertsTrash: string;
  alertsTrashDetail: string;
  alertsCheckHours: string;
  alertsClosedFor: string;
  alertsClosedWeekend: string;
  alertsOfficeHours: string;
  alertsLibrariesEarly: string;
  alertsLibrariesSome: string;
  alertsLibrariesNormal: string;
  alertsTrashCheck: string;
  alertsTrashNormal: string;
  alertsTrashFriday: string;
  alertsTrashFrom: string;
  alertsThisWeek: string;
  alertsWeekOf: string;
  alertsUpcoming: string;
  alertsNoticesHeading: string;
  alertsNoticesNone: string;
  alertsNoticesEnglishNote: string;
  alertsLevelNotice: string;
  alertsLevelAdvisory: string;
  alertsNoticeRegion: string;
  alertsNoticeDismiss: string;
  alertsSignupHeading: string;
  alertsSignupText: string;
  alertsSignupAction: string;
  alertsSignupHelp: string;
  alertsSignupTranslations: string;
  alertsNumbersHeading: string;
  alertsNumber911: string;
  alertsNumberPolice: string;
  alertsNumberCrisis: string;
  alertsNumber988: string;
  alertsNumberMc311: string;
  alertsUtilitiesHeading: string;
  alertsUtilityPepco: string;
  alertsUtilityBge: string;
  alertsUtilityWssc: string;
  alertsUtilityGas: string;
  alertsReportStorm: string;
  /** Holiday names, schedules, places and link labels, keyed by the English text in the data. */
  alertsTerms: Record<string, string>;
  departmentsHeading: string;
  departmentsSubheading: string;
  departmentsSelectHint: string;
  departmentsSearchPlaceholder: string;
  newsHeading: string;
  newsSubheading: string;
  eventsHeading: string;
  govHeading: string;
  govSubheading: string;
  accessibilityHeading: string;
  accessibilitySubheading: string;
  requestAccommodation: string;
  footerAddress: string;
  footerNote: string;
  footerConcept: string;
  footerDisclaimer: string;
  footerSocialLabel: string;
  footerPopularHubs: string;
  footerGovernment: string;
  footerSafetyPolicies: string;
  footerDocuments: string;
  footerCareers: string;
  footerOpenData: string;
  footerPublicRecords: string;
  footerAccessibilityStatement: string;
  footerPrivacyPolicy: string;
  footerFollowCounty: string;
  footerBackToTop: string;
  footerStaffCms: string;
  footerLanguagesNote: string;
  footerEmergency: string;
  footerPoliceNonEmergency: string;
  footerCrisisCenter: string;
  footerOigHotline: string;
  footerAllDepartments: string;
  footerFullSearch: string;
  footerAlertSignup: string;
  footerRegionalCenters: string;
  footerFindCouncilmember: string;
  footerTrashSchedule: string;
  footerMc311Center: string;
  pageHelpQuestion: string;
  pageHelpYes: string;
  pageHelpNo: string;
  pageHelpYesReply: string;
  pageHelpNoReply: string;
  pageHelpMc311: string;
  feedbackMessageLabel: string;
  feedbackHint: string;
  feedbackContactLabel: string;
  feedbackContactError: string;
  feedbackSend: string;
  feedbackSending: string;
  feedbackSent: string;
  feedbackFailed: string;
  mobileHome: string;
  mobileServices: string;
  mobileSchedule: string;
  menuSubtitle: string;
  menuOpen: string;
  menuClose: string;
  menuSearchLabel: string;
  menuSearchPlaceholder: string;
  menuSearchGo: string;
  menuRequestMc311: string;
  menuCall311: string;
  menuExplore: string;
  menuSections: string;
  textSizeDefault: string;
  textSizeLarge: string;
  textSizeXlarge: string;
  menuHhsMeta: string;
  menuHousingMeta: string;
  menuTransitMeta: string;
  menuParksMeta: string;
  menuBusinessMeta: string;
  menuAlertsMeta: string;
  menuVotingMeta: string;
  menuGovMeta: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  en: {
    langName: 'English',
    skipToContent: 'Skip to main content',
    conceptLabel: 'Concept Prototype:',
    conceptNotice: 'Unofficial redesign demo — not the official Montgomery County website.',
    conceptVisitOfficial: 'Visit official montgomerycountymd.gov',
    conceptRegion: 'Concept prototype notice',
    pageToolsTranslated: 'The tools on this page are in English.',
    searchTry: 'Try:',
    searchTryRent: 'Rent cap',
    searchTryTrash: 'Trash pickup day',
    searchTryBus: 'Free bus rides',
    searchTryMedicaid: 'Medicaid rules',
    heroCaption: 'Accessible civic spaces and libraries across Rockville, Silver Spring, Bethesda, Wheaton, and Germantown.',
    pickupNoticeTitle: 'Holiday trash and recycling pickup',
    pickupNoticeFriday: '{holiday}: Friday pickup moves to {date}.',
    pickupNoticeFrom: '{holiday}: pickups from {day} on move one day later. The last one is {date}.',
    pickupNoticeAction: 'Check pickup day',
    scheduleEmpty: 'Enter your street address.',
    guideButton: 'Ask Guide',
    guideTitle: 'County Guide',
    guideSubtitle: 'Multilingual · Cited from county pages',
    guideRestart: 'Start new conversation',
    guideClose: 'Close County Guide',
    guideSafety: 'Not for emergencies: call 911. Do not share Social Security numbers, bank numbers, or passwords.',
    guideIntroTitle: 'Ask in any language',
    guideIntro: 'Answers come from the pages on this site about services, schedules, housing, health, and county offices. The guide can also point you to the right 311 page or phone number.',
    guideTry: 'Try asking:',
    guideInput: 'Ask a question in any language',
    guideSend: 'Send question',
    pageInEnglish: 'This page is in English. Call 311 and ask for an interpreter.',
    navServices: 'Services',
    navBusinesses: 'Businesses',
    navDepartments: 'Departments',
    navNews: 'News & Events',
    navGovernment: 'Government',
    navSearch: 'Search',
    callMc311: 'Contact 311',
    a11yLabel: 'Display & accessibility',
    displayButton: 'Display',
    languageLabel: 'Language',
    textSizeLabel: 'Text size',
    highContrast: 'High contrast',
    readableSpacing: 'Wide spacing',
    reducedMotion: 'Reduce motion',
    savedServices: 'Saved',
    heroTitle: 'County services, clearer and easier to reach',
    heroSubtitle:
      'Find everyday services, pay taxes, check trash and recycling schedules, ride public transit, or request help from Montgomery County, Maryland.',
    searchPlaceholder: 'Search services, departments, or schedules',
    searchButton: 'Search',
    searchAria: 'Search Montgomery County services, departments, news, and events',
    popularTasks: 'Common tasks',
    noResults: 'No matching county resources found. Try another keyword or contact MC311.',
    toolsHeading: 'Tools for residents',
    toolsSubheading: 'Enter an address or answer a few questions to get an answer for your situation. No sign-in needed.',
    toolPickupTitle: 'When is my trash and recycling pickup?',
    toolPickupMeta: 'Enter your street address',
    toolBenefitsTitle: 'What benefits could my household get?',
    toolBenefitsMeta: 'Enter household size and income',
    toolRentTitle: 'Is my rent increase allowed?',
    toolRentMeta: 'Enter your current and new rent',
    toolMedicaidTitle: 'Do the Medicaid work rules apply to me?',
    toolMedicaidMeta: '3 questions, about 3 minutes',
    toolComplaintTitle: 'Where do I file a housing complaint?',
    toolComplaintMeta: '4 questions, about 1 minute',
    toolStatusTitle: 'What is the status of my 311 request?',
    toolStatusMeta: 'Opens the county site in a new tab. Have your request number and email ready.',
    toolCouncilTitle: 'Who is my councilmember?',
    toolCouncilMeta: 'Opens the county’s district map in a new tab',
    hubsHeading: 'Browse by topic',
    hubHhsTitle: 'Food, Health & Bills (HHS)',
    hubHhsMeta: 'SNAP · Medicaid rules · Energy aid',
    hubHousingTitle: 'Housing & Rent Support',
    hubHousingMeta: '5.2% cap calculator · Eviction help',
    hubBusinessTitle: 'Businesses, Jobs & Bids',
    hubBusinessMeta: 'MOVE grants · Procurement · Careers',
    hubTransitTitle: 'Transit, Ride On & Roads',
    hubTransitMeta: 'Free buses · Parking · Potholes',
    hubParksTitle: 'Libraries, Parks & Rec',
    hubParksMeta: '21 branches · Pools · Permits',
    hubAlertsTitle: 'County Status & Alerts',
    hubAlertsMeta: 'Operating status · Alert Montgomery',
    hubVotingTitle: 'Elections & Voting',
    hubVotingMeta: 'Register · Mail-in · Drop boxes',
    hubGovTitle: 'Government & Council',
    hubGovMeta: 'Find Councilmember · Open Budget · OIG',
    servicesHeading: 'Resident Services',
    servicesSubheading:
      'Browse the tasks Montgomery County residents use most often, grouped in plain language with clear steps and fees.',
    filterAll: 'All Services',
    filterPayments: 'Payments & Taxes',
    filterProperty: 'Property & Trash',
    filterTransit: 'Transit & Roads',
    filterHealth: 'Health & Social',
    filterParks: 'Parks & Libraries',
    filterBusiness: 'Business & Permits',
    filterJobs: 'Jobs & Careers',
    scheduleHeading: 'Check Your Collection Schedule',
    scheduleSubheading:
      'Your pickup day depends on your street address. Enter it to see your day and any holiday change.',
    scheduleOfficialBtn: 'Check on the county site',
    scheduleGoodToKnow: 'Good to know',
    scheduleCityNote: 'Rockville, Gaithersburg, Takoma Park, and some smaller towns run their own collection.',
    scheduleSetOutNote: 'Set carts and bins at the curb by 7:00 AM on your collection day.',
    scheduleDropOffNote: 'You can also drop items off at the Shady Grove Transfer Station, 16101 Frederick Road.',
    scheduleReportMissed: 'Report missed pickup',
    scheduleMissedNote: 'Call Monday to Friday, 7 AM to 7 PM, no later than two business days after your collection day. Leave your items at the curb.',
    scheduleBulk: 'Schedule bulk pickup',
    scheduleAddressLabel: 'Street address',
    scheduleAddressHint: 'Example: 10111 Parkwood Dr',
    scheduleSubmit: 'Find my pickup day',
    scheduleLoading: 'Looking up your address…',
    scheduleRecycling: 'Recycling and yard trim',
    scheduleTrash: 'Trash',
    scheduleNext: 'Next pickup: {date}',
    scheduleMoved: 'Moved one day later because of a holiday.',
    schedulePrivate: 'The county doesn’t collect trash here. Contact your private hauler or HOA.',
    scheduleNoRecycling: 'No county recycling pickup found.',
    scheduleEligible: 'County pickup is for single-family homes and townhomes. If this is an apartment, condo, or business, ask your building manager.',
    scheduleTown: '{town} runs its own collection, so its schedule may differ from the county’s.',
    scheduleTownLink: 'See {town} schedule',
    scheduleNoService: 'We didn’t find county pickup at this address. Check on the county site or call 311.',
    scheduleChoose: 'Which address is yours?',
    scheduleNotFound: 'We couldn’t find that address. Include the house number and street name, such as 10111 Parkwood Dr.',
    scheduleError: 'We can’t look up addresses right now. Check on the county site or call 311.',
    schedulePrivacy: 'We send your address to the county’s map service to find your day. We don’t save it.',
    scheduleDays: { monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday' },
    weatherUntil: 'until {end}.',
    weatherFromUntil: 'from {start} until {end}.',
    weatherDetails: 'See details',
    weatherMore: '{count} more on the alerts page',
    weatherDismiss: 'Dismiss',
    alertsTitle: 'County Status & Emergency Alerts',
    alertsSubtitle: 'Check today’s planned county schedule, live weather alerts, service notices, emergency hotlines, and Alert Montgomery notification sign-up.',
    alertsBreadcrumb: 'Breadcrumb',
    alertsBackHome: 'Back to home',
    alertsHeroAlt: 'Montgomery County civic building and landscaped public plaza in Rockville.',
    alertsHeroFallback: 'Montgomery County Civic Building',
    alertsHeroCaption: 'Planned schedules for county offices, Ride On, libraries, and trash pickup.',
    alertsNewTab: '(opens in a new tab)',
    alertsWeatherHeading: 'Weather alerts',
    alertsWeatherEnglishNote: 'The National Weather Service issues these alerts in English. The official text is shown below.',
    alertsWeatherUntil: 'Until {end}',
    alertsWeatherFromUntil: 'From {start} until {end}',
    alertsWeatherWhatToDo: 'What to do',
    alertsWeatherFullDetails: 'Full alert details',
    alertsWeatherLoading: 'Checking for weather alerts…',
    alertsWeatherError: 'We can’t load current weather alerts right now. Check the National Weather Service. In an emergency, call 911.',
    alertsWeatherNone: 'No active weather alerts for Montgomery County.',
    alertsWeatherChecked: 'From the National Weather Service. Last checked at {time}.',
    alertsWeatherLink: 'See National Weather Service alerts and forecast',
    alertsScheduleHeading: 'Today’s planned schedule',
    alertsOemhs: 'Emergency Management (OEMHS)',
    alertsScheduleAdvisory: 'A county advisory is in effect and may change these hours. See the county notices below or call 311.',
    alertsScheduleConfirm: 'Weather or an emergency can change these hours. Call 311 to confirm before you go.',
    alertsComingUp: 'Coming up',
    alertsViewDetails: 'View details',
    alertsDetailsFor: 'for {service}',
    alertsHolidaySources: 'Official holiday schedules:',
    alertsOffices: 'County government offices',
    alertsOfficesDetail: 'Some offices keep different hours. Check the department before you go.',
    alertsRideOn: 'Ride On and Flash buses',
    alertsRideOnDetail: 'Ride On Flex, extRa, and Flash Blue may not run on holidays.',
    alertsLibraries: 'Public libraries',
    alertsLibrariesDetail: 'Hours vary by branch. Recreation centers have their own holiday hours.',
    alertsTrash: 'Trash and recycling pickup',
    alertsTrashDetail: 'County pickup only. Some cities and towns run their own collection.',
    alertsCheckHours: 'Check today’s hours',
    alertsClosedFor: 'Closed for {holiday}',
    alertsClosedWeekend: 'Closed for the weekend',
    alertsOfficeHours: 'Normal hours, 8:30 AM to 5 PM',
    alertsLibrariesEarly: 'All branches close by 6 PM',
    alertsLibrariesSome: 'Some branches open',
    alertsLibrariesNormal: 'Normal branch hours',
    alertsTrashCheck: 'Check your pickup day',
    alertsTrashNormal: 'Normal schedule this week',
    alertsTrashFriday: 'Friday pickups move to Saturday',
    alertsTrashFrom: 'Pickups from {day} on move one day later',
    alertsThisWeek: '{change} this week',
    alertsWeekOf: 'Week of {date}: {change}',
    alertsUpcoming: '{date}: {change}',
    alertsNoticesHeading: 'County notices ({count})',
    alertsNoticesNone: 'No county notices right now.',
    alertsNoticesEnglishNote: 'County notices are published in English.',
    alertsLevelNotice: 'Notice',
    alertsLevelAdvisory: 'Advisory',
    alertsNoticeRegion: 'County service notice',
    alertsNoticeDismiss: 'Dismiss county notice',
    alertsSignupHeading: 'Sign up for Alert Montgomery',
    alertsSignupText: 'Get emergency alerts from the county by text, email or voice message. Choose places such as home, work or your child’s school, and topics such as severe weather, power and water outages, road closures, and government and school closures.',
    alertsSignupAction: 'Sign up on the county site',
    alertsSignupHelp: 'Need help signing up? Call 311 or 240-777-0311.',
    alertsSignupTranslations: 'Read current county emergency alerts in other languages',
    alertsNumbersHeading: 'Emergency & 24/7 Crisis Numbers',
    alertsNumber911: 'Fire, Police & Medical Emergency',
    alertsNumberPolice: 'Police Non-Emergency',
    alertsNumberCrisis: 'Montgomery County 24/7 Crisis Center',
    alertsNumber988: 'National Suicide & Crisis Lifeline',
    alertsNumberMc311: 'MC311 County Services (150+ languages)',
    alertsUtilitiesHeading: 'Power, Water & Storm Reporting',
    alertsUtilityPepco: 'Pepco Power Outages',
    alertsUtilityBge: 'BGE Electric & Gas',
    alertsUtilityWssc: 'WSSC Water Main Breaks (24/7)',
    alertsUtilityGas: 'Washington Gas Odor / Leak',
    alertsReportStorm: 'Report downed tree or flooded road via MC311',
    alertsTerms: {
      'Montgomery County': 'Montgomery County',
      'Northwest Montgomery County': 'Northwest Montgomery County',
      'Central and Southeast Montgomery County': 'Central and Southeast Montgomery County',
      'Libraries': 'Libraries',
      'Ride On': 'Ride On',
      'Trash and recycling': 'Trash and recycling',
      'Weekday schedule': 'Weekday schedule',
      'Saturday schedule': 'Saturday schedule',
      'Sunday schedule': 'Sunday schedule',
      'Holiday schedule': 'Holiday schedule',
      'Weekday schedule, ends at 10 PM': 'Weekday schedule, ends at 10 PM',
      'Check the holiday schedule': 'Check the holiday schedule',
      'Christmas Eve': 'Christmas Eve',
      'Christmas Day': 'Christmas Day',
      'Christmas Day (observed)': 'Christmas Day (observed)',
      'New Year’s Eve': 'New Year’s Eve',
      'New Year’s Day': 'New Year’s Day',
      'Martin Luther King Jr. Day': 'Martin Luther King Jr. Day',
      'Martin Luther King Jr. Day weekend': 'Martin Luther King Jr. Day weekend',
      'Presidents Day': 'Presidents Day',
      'Presidents Day weekend': 'Presidents Day weekend',
      'Easter': 'Easter',
      'library staff day': 'library staff day',
      'Memorial Day': 'Memorial Day',
      'Memorial Day weekend': 'Memorial Day weekend',
      'Juneteenth': 'Juneteenth',
      'Juneteenth (observed)': 'Juneteenth (observed)',
      'Independence Day': 'Independence Day',
      'Independence Day (observed)': 'Independence Day (observed)',
      'Labor Day': 'Labor Day',
      'Labor Day weekend': 'Labor Day weekend',
      'Veterans Day': 'Veterans Day',
      'Thanksgiving Day': 'Thanksgiving Day',
    },
    departmentsHeading: 'Departments & Agencies',
    departmentsSubheading:
      'Direct phone numbers, TTY lines, addresses, and office hours for Montgomery County departments.',
    departmentsSelectHint: 'Select any office for divisions, locations, and FAQs.',
    departmentsSearchPlaceholder: 'Filter departments by name or keyword',
    newsHeading: 'County News & Updates',
    newsSubheading:
      'Official announcements, seasonal service changes, and public health updates across Montgomery County.',
    eventsHeading: 'Upcoming Meetings & Events',
    govHeading: 'How County Government Works',
    govSubheading:
      'Connect with elected leadership, attend accessible public hearings, and track decisions affecting your neighborhood.',
    accessibilityHeading: 'Accessibility & Language Support',
    accessibilitySubheading:
      'Montgomery County is committed to ensuring every resident can access information, buildings, and public meetings equally.',
    requestAccommodation: 'Request accommodation',
    footerAddress: '101 Monroe Street, Rockville, MD 20850',
    footerNote: 'Unofficial resident portal concept for Montgomery County, Maryland.',
    footerConcept: 'Redesign Concept',
    footerDisclaimer: 'Unofficial Redesign Concept: This site is an interactive prototype created for design demonstration and is not the official Montgomery County Government website. For official services and filings, visit {site}.',
    footerSocialLabel: 'Montgomery County on {name}',
    footerPopularHubs: 'Popular Hubs',
    footerGovernment: 'Government & Resources',
    footerSafetyPolicies: 'Safety & Policies',
    footerDocuments: 'Documents & PDFs',
    footerCareers: 'County Jobs & Careers',
    footerOpenData: 'Open Budget & Data',
    footerPublicRecords: 'Public Records (MPIA)',
    footerAccessibilityStatement: 'Accessibility Statement',
    footerPrivacyPolicy: 'Privacy & User Rights',
    footerFollowCounty: 'Connect with Montgomery County',
    footerBackToTop: 'Back to top',
    footerStaffCms: 'Staff Content Studio (CMS)',
    footerLanguagesNote: '150+ languages supported · Press 2 for Spanish',
    footerEmergency: 'Emergency',
    footerPoliceNonEmergency: 'Police non-emergency',
    footerCrisisCenter: '24/7 Crisis Center',
    footerOigHotline: 'OIG Fraud Hotline',
    footerAllDepartments: 'All 28 Departments & Offices',
    footerFullSearch: 'Full Search & Filters',
    footerAlertSignup: 'Alert Montgomery & Updates',
    footerRegionalCenters: 'Regional Services Centers',
    footerFindCouncilmember: 'Find my Councilmember',
    footerTrashSchedule: 'Trash & Recycling Schedule',
    footerMc311Center: 'MC311 Service Center',
    pageHelpQuestion: 'Did you find what you needed?',
    pageHelpYes: 'Yes',
    pageHelpNo: 'No',
    pageHelpYesReply: 'Glad it helped.',
    pageHelpNoReply: 'MC311 can help. Call 311 or 240-777-0311, Monday to Friday, 7 AM to 7 PM.',
    pageHelpMc311: 'See online requests and phone numbers',
    feedbackMessageLabel: 'What was missing or unclear?',
    feedbackHint: 'This goes to the team that runs this demo site, not to MC311. Please leave out Social Security numbers, account numbers and medical details.',
    feedbackContactLabel: 'Email or phone, if you want a reply (optional)',
    feedbackContactError: 'Enter an email address, or a phone number with area code.',
    feedbackSend: 'Send note',
    feedbackSending: 'Sending…',
    feedbackSent: 'Thank you. Your note was sent to the site team.',
    feedbackFailed: 'Your note was not sent. Please try again later. For help now, call 311.',
    mobileHome: 'Home',
    mobileServices: 'Services',
    mobileSchedule: 'Schedule',
    menuSubtitle: 'Resident Portal Navigation',
    menuOpen: 'Open navigation menu',
    menuClose: 'Close navigation menu',
    menuSearchLabel: 'Search Montgomery County services, departments, and documents',
    menuSearchPlaceholder: 'Search services, permits, forms...',
    menuSearchGo: 'Go',
    menuRequestMc311: 'Contact MC311',
    menuCall311: 'Call 311',
    menuExplore: 'Explore Portal',
    menuSections: 'Portal sections',
    textSizeDefault: 'Default text size',
    textSizeLarge: 'Large text size',
    textSizeXlarge: 'Extra large text size',
    menuHhsMeta: 'Food, Medicaid, bills',
    menuHousingMeta: 'Rent cap, repairs, aid',
    menuTransitMeta: 'Ride On, parking, potholes',
    menuParksMeta: '21 branches, pools, rec',
    menuBusinessMeta: 'Licenses, bids, careers',
    menuAlertsMeta: 'Operating status, weather',
    menuVotingMeta: 'Register, ballots, boxes',
    menuGovMeta: 'Council, budget, open data',
  },
  es: {
    langName: 'Español',
    skipToContent: 'Saltar al contenido principal',
    conceptLabel: 'Prototipo no oficial:',
    conceptNotice: 'Este no es el sitio web oficial del Condado de Montgomery.',
    conceptVisitOfficial: 'Ir al sitio oficial: montgomerycountymd.gov',
    conceptRegion: 'Aviso: sitio no oficial',
    pageToolsTranslated: 'Las herramientas de esta página están en español. El resto está en inglés. Para ayuda, llame al 311 y presione 2.',
    searchTry: 'Pruebe:',
    searchTryRent: 'Límite de alquiler',
    searchTryTrash: 'Día de basura',
    searchTryBus: 'Autobús gratis',
    searchTryMedicaid: 'Reglas de Medicaid',
    heroCaption: 'Espacios públicos y bibliotecas accesibles en Rockville, Silver Spring, Bethesda, Wheaton y Germantown.',
    pickupNoticeTitle: 'Recolección de basura y reciclaje en días feriados',
    pickupNoticeFriday: '{holiday}: la recolección del viernes pasa al {date}.',
    pickupNoticeFrom: '{holiday}: a partir del {day}, las recolecciones se hacen un día después. La última es el {date}.',
    pickupNoticeAction: 'Consultar mi día',
    scheduleEmpty: 'Escriba su dirección.',
    guideButton: 'Preguntar',
    guideTitle: 'Guía del condado',
    guideSubtitle: 'Varios idiomas · Con fuentes del condado',
    guideRestart: 'Iniciar otra conversación',
    guideClose: 'Cerrar la guía del condado',
    guideSafety: 'No es para emergencias: llame al 911. No comparta números de Seguro Social, datos bancarios ni contraseñas.',
    guideIntroTitle: 'Pregunte en cualquier idioma',
    guideIntro: 'Las respuestas provienen de las páginas de este sitio sobre servicios, horarios, vivienda, salud y oficinas del condado. La guía también puede indicarle la página o el teléfono correcto del 311.',
    guideTry: 'Pruebe a preguntar:',
    guideInput: 'Escriba su pregunta en cualquier idioma',
    guideSend: 'Enviar pregunta',
    pageInEnglish: 'Esta página está en inglés. Llame al 311 y presione 2 para español.',
    navServices: 'Servicios',
    navBusinesses: 'Negocios',
    navDepartments: 'Departamentos',
    navNews: 'Noticias y Eventos',
    navGovernment: 'Gobierno',
    navSearch: 'Buscar',
    callMc311: 'Contactar al 311',
    a11yLabel: 'Accesibilidad',
    displayButton: 'Pantalla',
    languageLabel: 'Idioma',
    textSizeLabel: 'Tamaño del texto',
    highContrast: 'Alto contraste',
    readableSpacing: 'Más espacio',
    reducedMotion: 'Menos movimiento',
    savedServices: 'Guardados',
    heroTitle: 'Servicios del condado, más claros y fáciles de usar',
    heroSubtitle:
      'Encuentre servicios diarios, pague impuestos, consulte horarios de basura y reciclaje, use el transporte público o pida ayuda al Condado de Montgomery.',
    searchPlaceholder: 'Buscar servicios, departamentos u horarios',
    searchButton: 'Buscar',
    searchAria: 'Buscar servicios, departamentos, noticias y eventos del Condado de Montgomery',
    popularTasks: 'Tareas frecuentes',
    noResults: 'No se encontraron resultados. Intente otra palabra o llame al 311 (MC311).',
    toolsHeading: 'Herramientas para residentes',
    toolsSubheading: 'Escriba una dirección o responda unas preguntas para obtener una respuesta según su situación. No necesita iniciar sesión.',
    toolPickupTitle: '¿Cuándo recogen mi basura y reciclaje?',
    toolPickupMeta: 'Escriba su dirección',
    toolBenefitsTitle: '¿Qué beneficios podría recibir mi hogar?',
    toolBenefitsMeta: 'Indique el tamaño del hogar y los ingresos',
    toolRentTitle: '¿Está permitido mi aumento de alquiler?',
    toolRentMeta: 'Indique su alquiler actual y el nuevo',
    toolMedicaidTitle: '¿Se me aplican las reglas de trabajo de Medicaid?',
    toolMedicaidMeta: '3 preguntas, unos 3 minutos',
    toolComplaintTitle: '¿Dónde presento una queja de vivienda?',
    toolComplaintMeta: '4 preguntas, alrededor de 1 minuto',
    toolStatusTitle: '¿Cuál es el estado de mi solicitud al 311?',
    toolStatusMeta: 'Abre el sitio del condado en otra pestaña. Tenga a mano su número de solicitud y correo electrónico.',
    toolCouncilTitle: '¿Quién es mi concejal?',
    toolCouncilMeta: 'Abre el mapa de distritos del condado en otra pestaña',
    hubsHeading: 'Explorar por tema',
    hubHhsTitle: 'Alimentos, Salud y Facturas (HHS)',
    hubHhsMeta: 'SNAP · Medicaid · Ayuda de energía',
    hubHousingTitle: 'Vivienda y Alquiler',
    hubHousingMeta: 'Aumento de alquiler: máx. 5.2% · Ayuda contra desalojo',
    hubBusinessTitle: 'Negocios, Empleos y Licitaciones',
    hubBusinessMeta: 'Subvenciones MOVE · Contratación pública · Empleos',
    hubTransitTitle: 'Transporte, Ride On y Calles',
    hubTransitMeta: 'Autobuses gratis · Estacionamiento · Baches',
    hubParksTitle: 'Bibliotecas, Parques y Recreación',
    hubParksMeta: '21 sucursales · Piscinas · Permisos',
    hubAlertsTitle: 'Estado del Condado y Alertas',
    hubAlertsMeta: 'Estado de operaciones · Alert Montgomery',
    hubVotingTitle: 'Elecciones y Votación',
    hubVotingMeta: 'Inscripción · Voto por correo · Buzones para papeletas',
    hubGovTitle: 'Gobierno y Concejo',
    hubGovMeta: 'Mi Concejal · Presupuesto · OIG',
    servicesHeading: 'Servicios para Residentes',
    servicesSubheading:
      'Explore los trámites más solicitados del Condado de Montgomery con pasos claros y costos.',
    filterAll: 'Todos',
    filterPayments: 'Pagos e Impuestos',
    filterProperty: 'Propiedad y Basura',
    filterTransit: 'Transporte y Calles',
    filterHealth: 'Salud y Ayuda',
    filterParks: 'Parques y Bibliotecas',
    filterBusiness: 'Negocios y Permisos',
    filterJobs: 'Empleos',
    scheduleHeading: 'Consulte su Horario de Recolección',
    scheduleSubheading:
      'Su día de recolección depende de su dirección. Escríbala para ver su día y cualquier cambio por feriado.',
    scheduleOfficialBtn: 'Consultar en el sitio del condado',
    scheduleGoodToKnow: 'Información útil',
    scheduleCityNote: 'Rockville, Gaithersburg, Takoma Park y algunos pueblos más pequeños tienen su propio servicio de recolección.',
    scheduleSetOutNote: 'Coloque los contenedores en la acera antes de las 7:00 a. m. el día de recolección.',
    scheduleDropOffNote: 'También puede llevar artículos a la estación Shady Grove Transfer Station, 16101 Frederick Road.',
    scheduleReportMissed: 'Reportar recolección omitida',
    scheduleMissedNote: 'Llame de lunes a viernes, de 7:00 a. m. a 7:00 p. m., a más tardar dos días hábiles después de su día de recolección. Deje los artículos en la acera.',
    scheduleBulk: 'Programar recolección de objetos grandes',
    scheduleAddressLabel: 'Dirección',
    scheduleAddressHint: 'Ejemplo: 10111 Parkwood Dr',
    scheduleSubmit: 'Buscar mi día',
    scheduleLoading: 'Buscando su dirección…',
    scheduleRecycling: 'Reciclaje y restos de jardín',
    scheduleTrash: 'Basura',
    scheduleNext: 'Próxima recolección: {date}',
    scheduleMoved: 'Se pospone un día por un feriado.',
    schedulePrivate: 'El condado no recoge la basura aquí. Comuníquese con su empresa privada o su asociación de propietarios (HOA).',
    scheduleNoRecycling: 'No encontramos recolección de reciclaje del condado.',
    scheduleEligible: 'El condado recoge en casas unifamiliares y casas adosadas. Si es un apartamento, condominio o negocio, pregunte al administrador del edificio.',
    scheduleTown: '{town} tiene su propio servicio, así que su horario puede ser diferente al del condado.',
    scheduleTownLink: 'Ver el horario de {town}',
    scheduleNoService: 'No encontramos recolección del condado en esta dirección. Consulte el sitio del condado o llame al 311.',
    scheduleChoose: '¿Cuál de estas direcciones es la suya?',
    scheduleNotFound: 'No encontramos esa dirección. Incluya el número y el nombre de la calle, por ejemplo 10111 Parkwood Dr.',
    scheduleError: 'No podemos buscar direcciones en este momento. Consulte el sitio del condado o llame al 311.',
    schedulePrivacy: 'Enviamos su dirección al servicio de mapas del condado para encontrar su día. No la guardamos.',
    scheduleDays: { monday: 'Lunes', tuesday: 'Martes', wednesday: 'Miércoles', thursday: 'Jueves', friday: 'Viernes' },
    weatherUntil: 'vigente hasta: {end}',
    weatherFromUntil: 'vigente desde: {start}, hasta: {end}',
    weatherDetails: 'Ver detalles',
    weatherMore: '{count} más en la página de alertas',
    weatherDismiss: 'Cerrar',
    alertsTitle: 'Estado del Condado y Alertas de Emergencia',
    alertsSubtitle: 'Consulte los horarios del condado previstos para hoy, las alertas meteorológicas en vivo, los avisos de servicio, los teléfonos de emergencia y la inscripción en Alert Montgomery.',
    alertsBreadcrumb: 'Ruta de navegación',
    alertsBackHome: 'Volver al inicio',
    alertsHeroAlt: 'Edificio público del Condado de Montgomery y plaza ajardinada en Rockville.',
    alertsHeroFallback: 'Edificio público del Condado de Montgomery',
    alertsHeroCaption: 'Horarios previstos de las oficinas del condado, Ride On, las bibliotecas y la recolección de basura.',
    alertsNewTab: '(se abre en una pestaña nueva)',
    alertsWeatherHeading: 'Alertas meteorológicas',
    alertsWeatherEnglishNote: 'El National Weather Service (Servicio Nacional de Meteorología) emite estas alertas en inglés. A continuación se muestra el texto oficial, sin traducir.',
    alertsWeatherUntil: 'Vigente hasta: {end}',
    alertsWeatherFromUntil: 'Vigente desde: {start} · Hasta: {end}',
    alertsWeatherWhatToDo: 'Qué hacer',
    alertsWeatherFullDetails: 'Detalles completos de la alerta',
    alertsWeatherLoading: 'Buscando alertas meteorológicas…',
    alertsWeatherError: 'No podemos cargar las alertas meteorológicas actuales en este momento. Consulte el National Weather Service. En una emergencia, llame al 911.',
    alertsWeatherNone: 'No hay alertas meteorológicas activas para el Condado de Montgomery.',
    alertsWeatherChecked: 'Fuente: National Weather Service. Última consulta: {time}',
    alertsWeatherLink: 'Ver alertas y pronóstico del National Weather Service',
    alertsScheduleHeading: 'Horarios previstos para hoy',
    alertsOemhs: 'Manejo de Emergencias (OEMHS)',
    alertsScheduleAdvisory: 'Hay una advertencia del condado vigente que puede cambiar estos horarios. Consulte los avisos del condado más abajo o llame al 311.',
    alertsScheduleConfirm: 'El clima o una emergencia pueden cambiar estos horarios. Llame al 311 para confirmar antes de ir.',
    alertsComingUp: 'Próximos cambios',
    alertsViewDetails: 'Ver detalles',
    alertsDetailsFor: 'sobre: {service}',
    alertsHolidaySources: 'Horarios oficiales de feriados:',
    alertsOffices: 'Oficinas del gobierno del condado',
    alertsOfficesDetail: 'Algunas oficinas tienen horarios diferentes. Consulte con el departamento antes de ir.',
    alertsRideOn: 'Autobuses Ride On y Flash',
    alertsRideOnDetail: 'Es posible que Ride On Flex, extRa y Flash Blue no funcionen en feriados.',
    alertsLibraries: 'Bibliotecas públicas',
    alertsLibrariesDetail: 'El horario varía según la sucursal. Los centros recreativos tienen su propio horario de feriados.',
    alertsTrash: 'Recolección de basura y reciclaje',
    alertsTrashDetail: 'Solo la recolección del condado. Algunas ciudades y pueblos tienen su propio servicio.',
    alertsCheckHours: 'Consulte el horario de hoy',
    alertsClosedFor: 'Cerradas ({holiday})',
    alertsClosedWeekend: 'Cerradas por el fin de semana',
    alertsOfficeHours: 'Horario normal, de 8:30 a. m. a 5:00 p. m.',
    alertsLibrariesEarly: 'Todas las sucursales cierran a más tardar a las 6:00 p. m.',
    alertsLibrariesSome: 'Algunas sucursales abren',
    alertsLibrariesNormal: 'Horario normal de cada sucursal',
    alertsTrashCheck: 'Consulte su día de recolección',
    alertsTrashNormal: 'Horario normal esta semana',
    alertsTrashFriday: 'las recolecciones del viernes pasan al sábado',
    alertsTrashFrom: 'a partir del {day}, las recolecciones se hacen un día después',
    alertsThisWeek: 'Esta semana: {change}',
    alertsWeekOf: 'Semana del {date}: {change}',
    alertsUpcoming: '{date}: {change}',
    alertsNoticesHeading: 'Avisos del condado ({count})',
    alertsNoticesNone: 'No hay avisos del condado en este momento.',
    alertsNoticesEnglishNote: 'El texto de los avisos del condado está en inglés.',
    alertsLevelNotice: 'Aviso',
    alertsLevelAdvisory: 'Advertencia',
    alertsNoticeRegion: 'Aviso de servicio del condado',
    alertsNoticeDismiss: 'Cerrar el aviso del condado',
    alertsSignupHeading: 'Suscríbase a Alert Montgomery',
    alertsSignupText: 'Reciba alertas de emergencia del condado por mensaje de texto, correo electrónico o mensaje de voz. Elija lugares, como su casa, su trabajo o la escuela de sus hijos, y temas, como clima severo, cortes de luz y agua, cierres de calles y cierres de oficinas públicas y escuelas.',
    alertsSignupAction: 'Inscribirse en el sitio del condado',
    alertsSignupHelp: '¿Necesita ayuda para inscribirse? Llame al 311 o al 240-777-0311.',
    alertsSignupTranslations: 'Leer en español las alertas de emergencia actuales del condado',
    alertsNumbersHeading: 'Teléfonos de emergencia y crisis 24/7',
    alertsNumber911: 'Emergencias: bomberos, policía y atención médica',
    alertsNumberPolice: 'Policía (casos que no son emergencia)',
    alertsNumberCrisis: 'Centro de Crisis 24/7 del Condado de Montgomery',
    alertsNumber988: 'Línea Nacional de Prevención del Suicidio y Crisis',
    alertsNumberMc311: 'MC311, servicios del condado (más de 150 idiomas)',
    alertsUtilitiesHeading: 'Reportar problemas de luz, agua y tormentas',
    alertsUtilityPepco: 'Pepco: cortes de luz',
    alertsUtilityBge: 'BGE: electricidad y gas',
    alertsUtilityWssc: 'WSSC Water: rotura de tuberías principales de agua (24/7)',
    alertsUtilityGas: 'Washington Gas: olor a gas o fuga de gas',
    alertsReportStorm: 'Reportar un árbol caído o una calle inundada por MC311',
    alertsTerms: {
      'Montgomery County': 'Condado de Montgomery',
      'Northwest Montgomery County': 'Noroeste del Condado de Montgomery',
      'Central and Southeast Montgomery County': 'Centro y sureste del Condado de Montgomery',
      'Libraries': 'Bibliotecas',
      'Ride On': 'Ride On',
      'Trash and recycling': 'Basura y reciclaje',
      'Weekday schedule': 'Horario de lunes a viernes',
      'Saturday schedule': 'Horario de sábado',
      'Sunday schedule': 'Horario de domingo',
      'Holiday schedule': 'Horario de feriado',
      'Weekday schedule, ends at 10 PM': 'Horario de lunes a viernes, termina a las 10:00 p. m.',
      'Check the holiday schedule': 'Consulte el horario de feriados',
      'Christmas Eve': 'Nochebuena',
      'Christmas Day': 'Navidad',
      'Christmas Day (observed)': 'Navidad, feriado observado',
      'New Year’s Eve': 'víspera de Año Nuevo',
      'New Year’s Day': 'Año Nuevo',
      'Martin Luther King Jr. Day': 'Día de Martin Luther King Jr.',
      'Martin Luther King Jr. Day weekend': 'fin de semana del Día de Martin Luther King Jr.',
      'Presidents Day': 'Día de los Presidentes',
      'Presidents Day weekend': 'fin de semana del Día de los Presidentes',
      'Easter': 'Pascua',
      'library staff day': 'jornada del personal de bibliotecas',
      'Memorial Day': 'Memorial Day',
      'Memorial Day weekend': 'fin de semana de Memorial Day',
      'Juneteenth': 'Juneteenth',
      'Juneteenth (observed)': 'Juneteenth, feriado observado',
      'Independence Day': 'Día de la Independencia',
      'Independence Day (observed)': 'Día de la Independencia, feriado observado',
      'Labor Day': 'Día del Trabajo, Labor Day',
      'Labor Day weekend': 'fin de semana de Labor Day',
      'Veterans Day': 'Día de los Veteranos',
      'Thanksgiving Day': 'Día de Acción de Gracias',
    },
    departmentsHeading: 'Departamentos y Agencias',
    departmentsSubheading:
      'Teléfonos directos, líneas TTY, direcciones y horarios de los departamentos del condado.',
    departmentsSelectHint: 'Elija una oficina para ver sus divisiones, ubicaciones y preguntas frecuentes.',
    departmentsSearchPlaceholder: 'Filtrar departamentos',
    newsHeading: 'Noticias y Actualizaciones',
    newsSubheading:
      'Anuncios oficiales, cambios de temporada y avisos de salud pública del condado.',
    eventsHeading: 'Reuniones y Eventos',
    govHeading: 'Gobierno del Condado',
    govSubheading:
      'Conéctese con sus representantes, asista a audiencias accesibles y siga decisiones locales.',
    accessibilityHeading: 'Accesibilidad e Idiomas',
    accessibilitySubheading:
      'El Condado de Montgomery se compromete a que todos los residentes tengan igual acceso a la información, los edificios y las reuniones públicas.',
    requestAccommodation: 'Solicitar adaptación',
    footerAddress: '101 Monroe Street, Rockville, MD 20850',
    footerNote: 'Prototipo no oficial de un portal para residentes del Condado de Montgomery, Maryland.',
    footerConcept: 'Prototipo no oficial',
    footerDisclaimer: 'Prototipo no oficial: este sitio es una demostración interactiva de diseño y no es el sitio web oficial del Gobierno del Condado de Montgomery. Para servicios y trámites oficiales, visite {site}.',
    footerSocialLabel: 'Condado de Montgomery en {name}',
    footerPopularHubs: 'Temas Populares',
    footerGovernment: 'Gobierno y Recursos',
    footerSafetyPolicies: 'Seguridad y Políticas',
    footerDocuments: 'Documentos y PDFs',
    footerCareers: 'Empleos del Condado',
    footerOpenData: 'Presupuesto y Datos Abiertos',
    footerPublicRecords: 'Registros Públicos (MPIA)',
    footerAccessibilityStatement: 'Declaración de Accesibilidad',
    footerPrivacyPolicy: 'Privacidad y Derechos',
    footerFollowCounty: 'Conéctese con el Condado',
    footerBackToTop: 'Volver arriba',
    footerStaffCms: 'Estudio de Contenido (CMS)',
    footerLanguagesNote: 'Más de 150 idiomas · Presione 2 para español',
    footerEmergency: 'Emergencia',
    footerPoliceNonEmergency: 'Policía (casos que no son emergencia)',
    footerCrisisCenter: 'Centro de Crisis 24/7',
    footerOigHotline: 'Línea de Fraude OIG',
    footerAllDepartments: 'Los 28 Departamentos y Oficinas',
    footerFullSearch: 'Búsqueda Completa y Filtros',
    footerAlertSignup: 'Alert Montgomery y Avisos',
    footerRegionalCenters: 'Centros de Servicios Regionales',
    footerFindCouncilmember: 'Buscar a mi Concejal',
    footerTrashSchedule: 'Horario de Basura y Reciclaje',
    footerMc311Center: 'Centro de Servicio MC311',
    pageHelpQuestion: '¿Encontró lo que necesitaba?',
    pageHelpYes: 'Sí',
    pageHelpNo: 'No',
    pageHelpYesReply: 'Nos alegra haberle ayudado.',
    pageHelpNoReply: 'El MC311 puede ayudarle. Llame al 311 o al 240-777-0311, de lunes a viernes, de 7 a. m. a 7 p. m. Presione 2 para español.',
    pageHelpMc311: 'Ver solicitudes en línea y teléfonos',
    feedbackMessageLabel: '¿Qué faltaba o no quedó claro?',
    feedbackHint: 'Esto llega al equipo que administra este sitio de demostración, no al MC311. No incluya números de Seguro Social, números de cuenta ni datos médicos.',
    feedbackContactLabel: 'Correo electrónico o teléfono, si desea una respuesta (opcional)',
    feedbackContactError: 'Escriba un correo electrónico o un número de teléfono con código de área.',
    feedbackSend: 'Enviar nota',
    feedbackSending: 'Enviando…',
    feedbackSent: 'Gracias. Su nota se envió al equipo del sitio.',
    feedbackFailed: 'Su nota no se envió. Inténtelo de nuevo más tarde. Si necesita ayuda ahora, llame al 311.',
    mobileHome: 'Inicio',
    mobileServices: 'Servicios',
    mobileSchedule: 'Horario',
    menuSubtitle: 'Navegación del portal para residentes',
    menuOpen: 'Abrir el menú de navegación',
    menuClose: 'Cerrar el menú de navegación',
    menuSearchLabel: 'Buscar servicios, departamentos y documentos del Condado de Montgomery',
    menuSearchPlaceholder: 'Buscar servicios, permisos...',
    menuSearchGo: 'Ir',
    menuRequestMc311: 'Contactar al MC311',
    menuCall311: 'Llamar al 311',
    menuExplore: 'Explorar el portal',
    menuSections: 'Secciones del portal',
    textSizeDefault: 'Tamaño de texto predeterminado',
    textSizeLarge: 'Texto grande',
    textSizeXlarge: 'Texto extragrande',
    menuHhsMeta: 'Alimentos, Medicaid, facturas',
    menuHousingMeta: 'Límite de alquiler, reparaciones, ayuda',
    menuTransitMeta: 'Ride On, estacionamiento, baches',
    menuParksMeta: '21 sucursales, piscinas, recreación',
    menuBusinessMeta: 'Licencias, licitaciones, empleos',
    menuAlertsMeta: 'Estado de operaciones, clima',
    menuVotingMeta: 'Inscripción, papeletas, buzones',
    menuGovMeta: 'Concejo, presupuesto, datos abiertos',
  },
  fr: {
    langName: 'Français',
    skipToContent: 'Aller au contenu principal',
    conceptLabel: 'Prototype non officiel :',
    conceptNotice: 'Ceci n’est pas le site officiel du comté de Montgomery.',
    conceptVisitOfficial: 'Aller au site officiel : montgomerycountymd.gov',
    conceptRegion: 'Avis : site non officiel',
    pageToolsTranslated: 'Les outils de cette page sont en français. Le reste est en anglais. Pour obtenir de l’aide, appelez le 311 et demandez un interprète.',
    searchTry: 'Essayez :',
    searchTryRent: 'Plafond des loyers',
    searchTryTrash: 'Jour de collecte',
    searchTryBus: 'Bus gratuits',
    searchTryMedicaid: 'Règles de Medicaid',
    heroCaption: 'Espaces publics et bibliothèques accessibles à Rockville, Silver Spring, Bethesda, Wheaton et Germantown.',
    pickupNoticeTitle: 'Collecte des ordures et du recyclage pendant les jours fériés',
    pickupNoticeFriday: '{holiday} : la collecte du vendredi est reportée au {date}.',
    pickupNoticeFrom: '{holiday} : à partir du {day}, les collectes sont reportées d’un jour. La dernière a lieu le {date}.',
    pickupNoticeAction: 'Vérifier mon jour',
    scheduleEmpty: 'Saisissez votre adresse.',
    guideButton: 'Guide',
    guideTitle: 'Guide du comté',
    guideSubtitle: 'Multilingue · Sources du comté',
    guideRestart: 'Nouvelle conversation',
    guideClose: 'Fermer le guide du comté',
    guideSafety: 'Pas pour les urgences : appelez le 911. Ne communiquez pas de numéro de sécurité sociale, de données bancaires ni de mot de passe.',
    guideIntroTitle: 'Posez votre question dans n’importe quelle langue',
    guideIntro: 'Les réponses proviennent des pages de ce site sur les services, les horaires, le logement, la santé et les bureaux du comté. Le guide peut aussi vous indiquer la bonne page ou le bon numéro du 311.',
    guideTry: 'Exemples de questions :',
    guideInput: 'Posez une question dans votre langue',
    guideSend: 'Envoyer la question',
    pageInEnglish: 'Cette page est en anglais. Appelez le 311 et demandez un interprète.',
    navServices: 'Services',
    navBusinesses: 'Entreprises',
    navDepartments: 'Départements',
    navNews: 'Actualités et Événements',
    navGovernment: 'Gouvernement',
    navSearch: 'Rechercher',
    callMc311: 'Contacter le 311',
    a11yLabel: 'Accessibilité',
    displayButton: 'Affichage',
    languageLabel: 'Langue',
    textSizeLabel: 'Taille du texte',
    highContrast: 'Contraste élevé',
    readableSpacing: 'Espacement large',
    reducedMotion: 'Réduire les animations',
    savedServices: 'Enregistrés',
    heroTitle: 'Les services du comté, plus simples et accessibles',
    heroSubtitle:
      'Accédez aux services essentiels, payez vos impôts, consultez les jours de collecte des ordures et du recyclage, utilisez Ride On ou contactez le comté de Montgomery.',
    searchPlaceholder: 'Rechercher un service, un département ou un horaire',
    searchButton: 'Rechercher',
    searchAria: 'Rechercher des services, départements, actualités et événements du comté de Montgomery',
    popularTasks: 'Tâches courantes',
    noResults: 'Aucun résultat trouvé. Essayez un autre mot-clé ou appelez le 311 (MC311).',
    toolsHeading: 'Outils pour les résidents',
    toolsSubheading: 'Saisissez une adresse ou répondez à quelques questions pour obtenir une réponse adaptée à votre situation. Aucune connexion requise.',
    toolPickupTitle: 'Quand passe la collecte des déchets et du recyclage ?',
    toolPickupMeta: 'Saisissez votre adresse',
    toolBenefitsTitle: 'À quelles aides mon foyer pourrait-il avoir droit ?',
    toolBenefitsMeta: 'Indiquez la taille du foyer et les revenus',
    toolRentTitle: 'Mon augmentation de loyer est-elle autorisée ?',
    toolRentMeta: 'Indiquez votre loyer actuel et le nouveau',
    toolMedicaidTitle: 'Les règles de travail de Medicaid me concernent-elles ?',
    toolMedicaidMeta: '3 questions, environ 3 minutes',
    toolComplaintTitle: 'Où déposer une plainte concernant mon logement ?',
    toolComplaintMeta: '4 questions, environ 1 minute',
    toolStatusTitle: 'Où en est ma demande au 311 ?',
    toolStatusMeta: 'Ouvre le site du comté dans un nouvel onglet. Préparez votre numéro de demande et votre adresse e-mail.',
    toolCouncilTitle: 'Qui est mon conseiller de comté ?',
    toolCouncilMeta: 'Ouvre la carte des districts du comté dans un nouvel onglet',
    hubsHeading: 'Parcourir par thème',
    hubHhsTitle: 'Alimentation, Santé et Factures (HHS)',
    hubHhsMeta: 'SNAP · Medicaid · Aide énergie',
    hubHousingTitle: 'Logement et Loyer',
    hubHousingMeta: 'Hausse de loyer : max. 5,2 % · Aide contre l’expulsion locative',
    hubBusinessTitle: 'Entreprises, Emplois et Appels d’offres',
    hubBusinessMeta: 'Subventions MOVE · Marchés publics · Emplois',
    hubTransitTitle: 'Transports, Ride On et Routes',
    hubTransitMeta: 'Bus gratuits · Stationnement · Nids-de-poule',
    hubParksTitle: 'Bibliothèques, Parcs et Loisirs',
    hubParksMeta: '21 succursales · Piscines · Permis',
    hubAlertsTitle: 'État des Services et Alertes',
    hubAlertsMeta: 'Services ouverts ou fermés · Alert Montgomery',
    hubVotingTitle: 'Élections et Vote',
    hubVotingMeta: 'Inscription · Vote par correspondance · Boîtes de dépôt',
    hubGovTitle: 'Gouvernement et Conseil',
    hubGovMeta: 'Élus · Budget ouvert · OIG',
    servicesHeading: 'Services aux Résidents',
    servicesSubheading:
      'Parcourez les services les plus utilisés avec des étapes claires, délais et frais.',
    filterAll: 'Tous',
    filterPayments: 'Paiements et Taxes',
    filterProperty: 'Propriété et Déchets',
    filterTransit: 'Transport et Routes',
    filterHealth: 'Santé et Social',
    filterParks: 'Parcs et Bibliothèques',
    filterBusiness: 'Entreprises et Permis',
    filterJobs: 'Emplois',
    scheduleHeading: 'Vérifier Votre Jour de Collecte',
    scheduleSubheading:
      'Votre jour de collecte dépend de votre adresse. Saisissez-la pour voir votre jour et tout changement lié à un jour férié.',
    scheduleOfficialBtn: 'Vérifier sur le site du comté',
    scheduleGoodToKnow: 'Bon à savoir',
    scheduleCityNote: 'Rockville, Gaithersburg, Takoma Park et quelques petites villes gèrent leur propre collecte.',
    scheduleSetOutNote: 'Placez les bacs au bord du trottoir avant 7 h le jour de la collecte.',
    scheduleDropOffNote: 'Vous pouvez aussi déposer des objets à la Shady Grove Transfer Station, 16101 Frederick Road.',
    scheduleReportMissed: 'Signaler une collecte manquée',
    scheduleMissedNote: 'Appelez du lundi au vendredi, de 7 h à 19 h, au plus tard deux jours ouvrables après votre jour de collecte. Laissez vos bacs et objets au bord du trottoir.',
    scheduleBulk: 'Planifier la collecte des encombrants',
    scheduleAddressLabel: 'Adresse',
    scheduleAddressHint: 'Exemple : 10111 Parkwood Dr',
    scheduleSubmit: 'Trouver mon jour',
    scheduleLoading: 'Recherche de votre adresse…',
    scheduleRecycling: 'Recyclage et déchets de jardin',
    scheduleTrash: 'Ordures ménagères',
    scheduleNext: 'Prochaine collecte : {date}',
    scheduleMoved: 'Reportée d’un jour en raison d’un jour férié.',
    schedulePrivate: 'Le comté ne collecte pas les ordures ici. Contactez votre prestataire privé ou votre association de propriétaires (HOA).',
    scheduleNoRecycling: 'Aucune collecte de recyclage du comté trouvée.',
    scheduleEligible: 'Le comté dessert les maisons individuelles et mitoyennes. Pour un appartement, une copropriété ou une entreprise, adressez-vous au gestionnaire de l’immeuble.',
    scheduleTown: '{town} gère sa propre collecte ; son calendrier peut différer de celui du comté.',
    scheduleTownLink: 'Voir le calendrier de {town}',
    scheduleNoService: 'Aucune collecte du comté trouvée à cette adresse. Consultez le site du comté ou appelez le 311.',
    scheduleChoose: 'Laquelle de ces adresses est la vôtre ?',
    scheduleNotFound: 'Adresse introuvable. Indiquez le numéro et le nom de la rue, par exemple 10111 Parkwood Dr.',
    scheduleError: 'La recherche d’adresse est indisponible pour le moment. Consultez le site du comté ou appelez le 311.',
    schedulePrivacy: 'Nous envoyons votre adresse au service cartographique du comté pour trouver votre jour. Nous ne la conservons pas.',
    scheduleDays: { monday: 'Lundi', tuesday: 'Mardi', wednesday: 'Mercredi', thursday: 'Jeudi', friday: 'Vendredi' },
    weatherUntil: 'jusqu’à {end}.',
    weatherFromUntil: 'de {start} à {end}.',
    weatherDetails: 'Voir les détails',
    weatherMore: 'Autres alertes sur la page des alertes : {count}',
    weatherDismiss: 'Fermer',
    alertsTitle: 'État des Services et Alertes d’Urgence',
    alertsSubtitle: 'Consultez les horaires du comté prévus aujourd’hui, les alertes météo en direct, les avis de service, les numéros d’urgence et l’inscription à Alert Montgomery.',
    alertsBreadcrumb: 'Fil d’Ariane',
    alertsBackHome: 'Retour à l’accueil',
    alertsHeroAlt: 'Bâtiment public du comté de Montgomery et place paysagée à Rockville.',
    alertsHeroFallback: 'Bâtiment public du comté de Montgomery',
    alertsHeroCaption: 'Horaires prévus des bureaux du comté, de Ride On, des bibliothèques et de la collecte des ordures.',
    alertsNewTab: '(s’ouvre dans un nouvel onglet)',
    alertsWeatherHeading: 'Alertes météo',
    alertsWeatherEnglishNote: 'Le National Weather Service (service météorologique national) publie ces alertes en anglais. Le texte officiel, non traduit, figure ci-dessous.',
    alertsWeatherUntil: 'En vigueur jusqu’à {end}',
    alertsWeatherFromUntil: 'En vigueur de {start} à {end}',
    alertsWeatherWhatToDo: 'Que faire',
    alertsWeatherFullDetails: 'Détails complets de l’alerte',
    alertsWeatherLoading: 'Recherche d’alertes météo…',
    alertsWeatherError: 'Nous ne pouvons pas charger les alertes météo actuelles pour le moment. Consultez le National Weather Service. En cas d’urgence, appelez le 911.',
    alertsWeatherNone: 'Aucune alerte météo en cours pour le comté de Montgomery.',
    alertsWeatherChecked: 'Source : National Weather Service. Dernière vérification : {time}.',
    alertsWeatherLink: 'Voir les alertes et prévisions du National Weather Service',
    alertsScheduleHeading: 'Horaires prévus aujourd’hui',
    alertsOemhs: 'Gestion des urgences (OEMHS)',
    alertsScheduleAdvisory: 'Une mise en garde du comté est en vigueur et peut modifier ces horaires. Consultez les avis du comté ci-dessous ou appelez le 311.',
    alertsScheduleConfirm: 'La météo ou une urgence peut modifier ces horaires. Appelez le 311 pour confirmer avant de vous déplacer.',
    alertsComingUp: 'Changements à venir',
    alertsViewDetails: 'Voir les détails',
    alertsDetailsFor: 'concernant : {service}',
    alertsHolidaySources: 'Horaires officiels des jours fériés :',
    alertsOffices: 'Bureaux du gouvernement du comté',
    alertsOfficesDetail: 'Certains bureaux ont des horaires différents. Vérifiez auprès du département avant de vous déplacer.',
    alertsRideOn: 'Bus Ride On et Flash',
    alertsRideOnDetail: 'Ride On Flex, extRa et Flash Blue peuvent ne pas circuler les jours fériés.',
    alertsLibraries: 'Bibliothèques publiques',
    alertsLibrariesDetail: 'Les horaires varient selon la succursale. Les centres de loisirs ont leurs propres horaires pour les jours fériés.',
    alertsTrash: 'Collecte des ordures et du recyclage',
    alertsTrashDetail: 'Collecte du comté uniquement. Certaines villes gèrent leur propre collecte.',
    alertsCheckHours: 'Vérifiez les horaires d’aujourd’hui',
    alertsClosedFor: 'Fermeture ({holiday})',
    alertsClosedWeekend: 'Fermeture pour le week-end',
    alertsOfficeHours: 'Horaires normaux, de 8 h 30 à 17 h',
    alertsLibrariesEarly: 'Toutes les succursales ferment au plus tard à 18 h',
    alertsLibrariesSome: 'Certaines succursales sont ouvertes',
    alertsLibrariesNormal: 'Horaires normaux des succursales',
    alertsTrashCheck: 'Vérifiez votre jour de collecte',
    alertsTrashNormal: 'Horaires normaux cette semaine',
    alertsTrashFriday: 'les collectes du vendredi sont reportées au samedi',
    alertsTrashFrom: 'à partir du {day}, les collectes sont reportées d’un jour',
    alertsThisWeek: 'Cette semaine : {change}',
    alertsWeekOf: 'Semaine du {date} : {change}',
    alertsUpcoming: '{date} : {change}',
    alertsNoticesHeading: 'Avis du comté ({count})',
    alertsNoticesNone: 'Aucun avis du comté pour le moment.',
    alertsNoticesEnglishNote: 'Le texte des avis du comté est en anglais.',
    alertsLevelNotice: 'Avis',
    alertsLevelAdvisory: 'Mise en garde',
    alertsNoticeRegion: 'Avis de service du comté',
    alertsNoticeDismiss: 'Fermer l’avis du comté',
    alertsSignupHeading: 'Inscrivez-vous à Alert Montgomery',
    alertsSignupText: 'Recevez les alertes d’urgence du comté par SMS, e-mail ou message vocal. Choisissez des lieux, comme votre domicile, votre travail ou l’école de vos enfants, et des sujets, comme la météo dangereuse, les coupures d’électricité et d’eau, les routes fermées et les fermetures de bureaux publics et d’écoles.',
    alertsSignupAction: 'S’inscrire sur le site du comté',
    alertsSignupHelp: 'Besoin d’aide pour vous inscrire ? Appelez le 311 ou le 240-777-0311.',
    alertsSignupTranslations: 'Lire en français les alertes d’urgence en cours du comté',
    alertsNumbersHeading: 'Numéros d’urgence et de crise 24 h/24, 7 j/7',
    alertsNumber911: 'Urgences : pompiers, police et secours médicaux',
    alertsNumberPolice: 'Police (hors urgence)',
    alertsNumberCrisis: 'Centre de crise du comté de Montgomery, 24 h/24, 7 j/7',
    alertsNumber988: 'Ligne nationale de prévention du suicide et de crise',
    alertsNumberMc311: 'MC311, services du comté (plus de 150 langues)',
    alertsUtilitiesHeading: 'Signaler un problème d’électricité, d’eau ou de tempête',
    alertsUtilityPepco: 'Pepco : pannes de courant',
    alertsUtilityBge: 'BGE : électricité et gaz',
    alertsUtilityWssc: 'WSSC Water : rupture de conduite d’eau principale (24 h/24, 7 j/7)',
    alertsUtilityGas: 'Washington Gas : odeur ou fuite de gaz',
    alertsReportStorm: 'Signaler un arbre tombé ou une route inondée via MC311',
    alertsTerms: {
      'Montgomery County': 'Comté de Montgomery',
      'Northwest Montgomery County': 'Nord-ouest du comté de Montgomery',
      'Central and Southeast Montgomery County': 'Centre et sud-est du comté de Montgomery',
      'Libraries': 'Bibliothèques',
      'Ride On': 'Ride On',
      'Trash and recycling': 'Ordures et recyclage',
      'Weekday schedule': 'Horaires de semaine',
      'Saturday schedule': 'Horaires du samedi',
      'Sunday schedule': 'Horaires du dimanche',
      'Holiday schedule': 'Horaires de jour férié',
      'Weekday schedule, ends at 10 PM': 'Horaires de semaine, fin du service à 22 h',
      'Check the holiday schedule': 'Vérifiez les horaires des jours fériés',
      'Christmas Eve': 'veille de Noël',
      'Christmas Day': 'Noël',
      'Christmas Day (observed)': 'Noël, jour férié observé',
      'New Year’s Eve': 'veille du Nouvel An',
      'New Year’s Day': 'jour de l’An',
      'Martin Luther King Jr. Day': 'Martin Luther King Jr. Day',
      'Martin Luther King Jr. Day weekend': 'week-end du Martin Luther King Jr. Day',
      'Presidents Day': 'Presidents Day',
      'Presidents Day weekend': 'week-end du Presidents Day',
      'Easter': 'Pâques',
      'library staff day': 'journée du personnel des bibliothèques',
      'Memorial Day': 'Memorial Day',
      'Memorial Day weekend': 'week-end du Memorial Day',
      'Juneteenth': 'Juneteenth',
      'Juneteenth (observed)': 'Juneteenth, jour férié observé',
      'Independence Day': 'Independence Day',
      'Independence Day (observed)': 'Independence Day, jour férié observé',
      'Labor Day': 'Labor Day',
      'Labor Day weekend': 'week-end du Labor Day',
      'Veterans Day': 'Veterans Day',
      'Thanksgiving Day': 'Thanksgiving',
    },
    departmentsHeading: 'Départements et Agences',
    departmentsSubheading:
      'Numéros de téléphone, lignes TTY, adresses et horaires d’ouverture officiels.',
    departmentsSelectHint: 'Choisissez un bureau pour voir ses divisions, ses adresses et les questions fréquentes.',
    departmentsSearchPlaceholder: 'Filtrer les départements',
    newsHeading: 'Actualités du Comté',
    newsSubheading:
      'Communiqués officiels, horaires saisonniers et informations de santé publique.',
    eventsHeading: 'Réunions et Événements',
    govHeading: 'Gouvernement du Comté',
    govSubheading:
      'Restez informé sur les dirigeants élus, les audiences publiques et les décisions locales.',
    accessibilityHeading: 'Accessibilité et Langues',
    accessibilitySubheading:
      'Le comté de Montgomery s’engage à garantir à tous les résidents un accès égal à l’information, aux bâtiments et aux réunions publiques.',
    requestAccommodation: 'Demander un aménagement',
    footerAddress: '101 Monroe Street, Rockville, MD 20850',
    footerNote: 'Prototype non officiel d’un portail pour les résidents du comté de Montgomery, Maryland.',
    footerConcept: 'Prototype non officiel',
    footerDisclaimer: 'Prototype non officiel : ce site est une démonstration interactive de conception et n’est pas le site officiel du gouvernement du comté de Montgomery. Pour les services et démarches officiels, consultez {site}.',
    footerSocialLabel: 'Comté de Montgomery sur {name}',
    footerPopularHubs: 'Thèmes Populaires',
    footerGovernment: 'Gouvernement et Ressources',
    footerSafetyPolicies: 'Sécurité et Politiques',
    footerDocuments: 'Documents et PDF',
    footerCareers: 'Emplois du Comté',
    footerOpenData: 'Budget et Données Ouvertes',
    footerPublicRecords: 'Documents Publics (MPIA)',
    footerAccessibilityStatement: 'Déclaration d’accessibilité',
    footerPrivacyPolicy: 'Confidentialité et Droits',
    footerFollowCounty: 'Suivre le Comté de Montgomery',
    footerBackToTop: 'Haut de page',
    footerStaffCms: 'Studio de Contenu (CMS)',
    footerLanguagesNote: 'Interprètes au 311 dans plus de 150 langues',
    footerEmergency: 'Urgences',
    footerPoliceNonEmergency: 'Police (hors urgence)',
    footerCrisisCenter: 'Centre de Crise 24/7',
    footerOigHotline: 'Ligne anti-fraude OIG',
    footerAllDepartments: 'Les 28 Départements et Bureaux',
    footerFullSearch: 'Recherche Complète et Filtres',
    footerAlertSignup: 'Alert Montgomery et Alertes',
    footerRegionalCenters: 'Centres de Services Régionaux',
    footerFindCouncilmember: 'Trouver mon Conseiller',
    footerTrashSchedule: 'Calendrier Déchets et Recyclage',
    footerMc311Center: 'Centre de Service MC311',
    pageHelpQuestion: 'Avez-vous trouvé ce que vous cherchiez ?',
    pageHelpYes: 'Oui',
    pageHelpNo: 'Non',
    pageHelpYesReply: 'Ravis d’avoir pu vous aider.',
    pageHelpNoReply: 'Le MC311 peut vous aider. Appelez le 311 ou le 240-777-0311, du lundi au vendredi, de 7 h à 19 h. Restez en ligne et demandez un interprète.',
    pageHelpMc311: 'Voir les demandes en ligne et les numéros',
    feedbackMessageLabel: 'Qu’est-ce qui manquait ou n’était pas clair ?',
    feedbackHint: 'Ce message est envoyé à l’équipe qui gère ce site de démonstration, et non au MC311. N’indiquez pas de numéro de sécurité sociale, de numéro de compte ni d’informations médicales.',
    feedbackContactLabel: 'E-mail ou téléphone, si vous souhaitez une réponse (facultatif)',
    feedbackContactError: 'Saisissez une adresse e-mail ou un numéro de téléphone avec l’indicatif régional.',
    feedbackSend: 'Envoyer',
    feedbackSending: 'Envoi en cours…',
    feedbackSent: 'Merci. Votre message a été envoyé à l’équipe du site.',
    feedbackFailed: 'Votre message n’a pas été envoyé. Réessayez plus tard. Pour obtenir de l’aide maintenant, appelez le 311.',
    mobileHome: 'Accueil',
    mobileServices: 'Services',
    mobileSchedule: 'Collecte',
    menuSubtitle: 'Navigation du portail des résidents',
    menuOpen: 'Ouvrir le menu de navigation',
    menuClose: 'Fermer le menu de navigation',
    menuSearchLabel: 'Rechercher des services, départements et documents du comté de Montgomery',
    menuSearchPlaceholder: 'Services, permis, formulaires...',
    menuSearchGo: 'OK',
    menuRequestMc311: 'Contacter MC311',
    menuCall311: 'Appeler le 311',
    menuExplore: 'Explorer le portail',
    menuSections: 'Sections du portail',
    textSizeDefault: 'Taille de texte par défaut',
    textSizeLarge: 'Grande taille de texte',
    textSizeXlarge: 'Très grande taille de texte',
    menuHhsMeta: 'Alimentation, Medicaid, factures',
    menuHousingMeta: 'Plafond des loyers, réparations, aides',
    menuTransitMeta: 'Ride On, stationnement, nids-de-poule',
    menuParksMeta: '21 succursales, piscines, loisirs',
    menuBusinessMeta: 'Licences, appels d’offres, emplois',
    menuAlertsMeta: 'Services ouverts ou fermés, météo',
    menuVotingMeta: 'Inscription, bulletins, boîtes de dépôt',
    menuGovMeta: 'Conseil, budget, données ouvertes',
  },
  zh: {
    langName: '中文',
    skipToContent: '跳至主要内容',
    conceptLabel: '非官方演示：',
    conceptNotice: '本网站不是蒙哥马利县政府的官方网站。',
    conceptVisitOfficial: '前往官方网站 montgomerycountymd.gov',
    conceptRegion: '非官方网站提示',
    pageToolsTranslated: '本页的工具提供中文版，其余内容为英文。如需帮助，请拨打 311 并要求提供口译。',
    searchTry: '试试：',
    searchTryRent: '房租涨幅上限',
    searchTryTrash: '垃圾收运日',
    searchTryBus: '免费公交',
    searchTryMedicaid: 'Medicaid 规定',
    heroCaption: 'Rockville、Silver Spring、Bethesda、Wheaton 和 Germantown 的无障碍公共空间与图书馆。',
    pickupNoticeTitle: '节假日垃圾与回收物收运',
    pickupNoticeFriday: '{holiday}：星期五的收运改到{date}。',
    pickupNoticeFrom: '{holiday}：从{day}起，收运推迟一天，最后一次为{date}。',
    pickupNoticeAction: '查询收运日',
    scheduleEmpty: '请输入您的街道地址。',
    guideButton: '问指南',
    guideTitle: '县政府指南',
    guideSubtitle: '多语言 · 引用县政府网页',
    guideRestart: '开始新对话',
    guideClose: '关闭县政府指南',
    guideSafety: '不适用于紧急情况，请拨打 911。请勿提供社会安全号码、银行账号或密码。',
    guideIntroTitle: '可用任何语言提问',
    guideIntro: '答案来自本网站有关服务、时间表、住房、健康和县政府办公室的页面。指南还可以告诉您合适的 311 页面或电话号码。',
    guideTry: '可以这样问：',
    guideInput: '用任何语言提问',
    guideSend: '发送问题',
    pageInEnglish: '本页面为英文。请拨打 311 并要求中文口译员协助。',
    navServices: '居民服务',
    navBusinesses: '商业与招标',
    navDepartments: '政府部门',
    navNews: '新闻与活动',
    navGovernment: '县政府',
    navSearch: '搜索',
    callMc311: '联系 311',
    a11yLabel: '无障碍显示',
    displayButton: '显示',
    languageLabel: '语言',
    textSizeLabel: '字号',
    highContrast: '高对比度',
    readableSpacing: '加宽间距',
    reducedMotion: '减少动画',
    savedServices: '已保存',
    heroTitle: '蒙哥马利县服务，更清晰、更易获取',
    heroSubtitle:
      '快速查询日常政务服务、在线缴税、垃圾与回收时间表、Ride On 公共交通或联系 MC311 获取多语言协助。',
    searchPlaceholder: '搜索服务、部门或时间表',
    searchButton: '搜索',
    searchAria: '搜索蒙哥马利县的服务、部门、新闻与活动',
    popularTasks: '常用服务',
    noResults: '未找到相关结果。请更换关键词或拨打 311（MC311）。',
    toolsHeading: '居民工具',
    toolsSubheading: '输入地址或回答几个问题，即可获得适合您情况的答案。无需登录。',
    toolPickupTitle: '我家的垃圾和回收物哪天收？',
    toolPickupMeta: '输入您的街道地址',
    toolBenefitsTitle: '我家可能获得哪些福利？',
    toolBenefitsMeta: '输入家庭人数和收入',
    toolRentTitle: '我的房租涨幅是否合规？',
    toolRentMeta: '输入目前租金和新租金',
    toolMedicaidTitle: 'Medicaid 工作规定适用于我吗？',
    toolMedicaidMeta: '3 个问题，约 3 分钟',
    toolComplaintTitle: '住房投诉应向哪里提交？',
    toolComplaintMeta: '4 个问题，约 1 分钟',
    toolStatusTitle: '我的 311 请求处理到哪一步了？',
    toolStatusMeta: '在新标签页中打开县政府网站。请准备好请求编号和电子邮箱。',
    toolCouncilTitle: '我的县议员是谁？',
    toolCouncilMeta: '在新标签页中打开县选区地图',
    hubsHeading: '按主题浏览',
    hubHhsTitle: '食品、健康与补助 (HHS)',
    hubHhsMeta: 'SNAP · Medicaid（医疗补助）规则 · 能源补助',
    hubHousingTitle: '住房与租金支持',
    hubHousingMeta: '5.2% 租金涨幅计算器 · 防止被房东驱逐',
    hubBusinessTitle: '商业、就业与招标',
    hubBusinessMeta: 'MOVE 补助 · 政府采购 · 县府招聘',
    hubTransitTitle: '公交、Ride On 与道路',
    hubTransitMeta: '免费公交 · 停车 · 路面坑洞',
    hubParksTitle: '图书馆、公园与康乐',
    hubParksMeta: '21 家分馆 · 游泳池 · 许可',
    hubAlertsTitle: '县政府运营状态与警报',
    hubAlertsMeta: '运营状态 · Alert Montgomery',
    hubVotingTitle: '选举与投票',
    hubVotingMeta: '选民登记 · 邮寄投票 · 选票投递箱',
    hubGovTitle: '县政府与县议会',
    hubGovMeta: '查找议员 · 公开预算 · 监察长',
    servicesHeading: '居民服务中心',
    servicesSubheading: '以清晰易懂的语言浏览最常用的县政府服务、办理步骤和费用说明。',
    filterAll: '全部服务',
    filterPayments: '缴费与税务',
    filterProperty: '房产与垃圾',
    filterTransit: '交通与道路',
    filterHealth: '健康与援助',
    filterParks: '公园与图书馆',
    filterBusiness: '商业与许可',
    filterJobs: '职位招聘',
    scheduleHeading: '查询垃圾与回收时间表',
    scheduleSubheading:
      '收运日期取决于您的街道地址。输入地址即可查看收运日和节假日调整。',
    scheduleOfficialBtn: '在县政府网站查询',
    scheduleGoodToKnow: '须知',
    scheduleCityNote: 'Rockville、Gaithersburg、Takoma Park 和一些较小的市镇自行负责垃圾收运。',
    scheduleSetOutNote: '请在收运日早上 7:00 前将垃圾桶放到路边。',
    scheduleDropOffNote: '您也可以将物品送至 Shady Grove Transfer Station，地址：16101 Frederick Road。',
    scheduleReportMissed: '报告漏收',
    scheduleMissedNote: '请在星期一至星期五早上 7:00 至晚上 7:00 致电，最迟不超过收运日后两个工作日。请将物品留在路边。',
    scheduleBulk: '预约大件清运',
    scheduleAddressLabel: '街道地址',
    scheduleAddressHint: '例如：10111 Parkwood Dr',
    scheduleSubmit: '查询我的收运日',
    scheduleLoading: '正在查询您的地址…',
    scheduleRecycling: '回收物和庭院垃圾',
    scheduleTrash: '垃圾',
    scheduleNext: '下次收运：{date}',
    scheduleMoved: '因节假日推迟一天。',
    schedulePrivate: '县政府不在此处收运垃圾。请联系您的私营收运公司或业主协会 (HOA)。',
    scheduleNoRecycling: '未找到县政府的回收服务。',
    scheduleEligible: '县政府仅为独栋住宅和联排住宅提供收运。如果是公寓、共管公寓或商铺，请咨询楼宇管理员。',
    scheduleTown: '{town} 自行负责收运，时间表可能与县政府不同。',
    scheduleTownLink: '查看 {town} 的时间表',
    scheduleNoService: '未找到该地址的县政府收运服务。请在县政府网站查询或拨打 311。',
    scheduleChoose: '哪个是您的地址？',
    scheduleNotFound: '找不到该地址。请输入门牌号和街道名称，例如 10111 Parkwood Dr。',
    scheduleError: '目前无法查询地址。请在县政府网站查询或拨打 311。',
    schedulePrivacy: '我们会将您的地址发送给县政府地图服务以查询收运日，不会保存。',
    scheduleDays: { monday: '星期一', tuesday: '星期二', wednesday: '星期三', thursday: '星期四', friday: '星期五' },
    weatherUntil: '持续至{end}。',
    weatherFromUntil: '{start} 至 {end}。',
    weatherDetails: '查看详情',
    weatherMore: '警报页面还有 {count} 条',
    weatherDismiss: '关闭',
    alertsTitle: '县政府运营状态与紧急警报',
    alertsSubtitle: '查看县政府今日计划安排、实时天气警报、服务通知、紧急热线，以及 Alert Montgomery 通知订阅。',
    alertsBreadcrumb: '页面路径',
    alertsBackHome: '返回首页',
    alertsHeroAlt: '位于 Rockville 的蒙哥马利县政府建筑和绿化公共广场。',
    alertsHeroFallback: '蒙哥马利县政府建筑',
    alertsHeroCaption: '县政府办公室、Ride On 公交、图书馆和垃圾收运的计划安排。',
    alertsNewTab: '（在新标签页中打开）',
    alertsWeatherHeading: '天气警报',
    alertsWeatherEnglishNote: '这些警报由 National Weather Service（美国国家气象局）以英文发布。以下为未经翻译的官方原文。',
    alertsWeatherUntil: '有效至 {end}',
    alertsWeatherFromUntil: '有效时间：{start} 至 {end}',
    alertsWeatherWhatToDo: '应对措施',
    alertsWeatherFullDetails: '警报完整详情',
    alertsWeatherLoading: '正在查询天气警报…',
    alertsWeatherError: '目前无法加载最新的天气警报。请查看 National Weather Service。如遇紧急情况，请拨打 911。',
    alertsWeatherNone: '蒙哥马利县目前没有生效的天气警报。',
    alertsWeatherChecked: '来源：National Weather Service。上次查询时间：{time}。',
    alertsWeatherLink: '查看 National Weather Service 的警报和预报',
    alertsScheduleHeading: '今日计划安排',
    alertsOemhs: '应急管理办公室 (OEMHS)',
    alertsScheduleAdvisory: '县政府警示正在生效，可能会改变以下时间安排。请查看下方的县政府通知或拨打 311。',
    alertsScheduleConfirm: '天气或紧急情况可能会改变以下时间安排。出发前请拨打 311 确认。',
    alertsComingUp: '近期变动',
    alertsViewDetails: '查看详情',
    alertsDetailsFor: '（{service}）',
    alertsHolidaySources: '官方节假日安排：',
    alertsOffices: '县政府办公室',
    alertsOfficesDetail: '部分办公室的办公时间不同。出发前请先向相关部门确认。',
    alertsRideOn: 'Ride On 和 Flash 公交',
    alertsRideOnDetail: 'Ride On Flex、extRa 和 Flash Blue 在节假日可能停运。',
    alertsLibraries: '公共图书馆',
    alertsLibrariesDetail: '各分馆开放时间不同。康乐中心有各自的节假日开放时间。',
    alertsTrash: '垃圾与回收物收运',
    alertsTrashDetail: '仅指县政府收运。部分市镇自行负责收运。',
    alertsCheckHours: '请查询今日开放时间',
    alertsClosedFor: '因{holiday}关闭',
    alertsClosedWeekend: '周末关闭',
    alertsOfficeHours: '正常办公，上午 8:30 至下午 5:00',
    alertsLibrariesEarly: '所有分馆最晚下午 6:00 闭馆',
    alertsLibrariesSome: '部分分馆开放',
    alertsLibrariesNormal: '各分馆正常开放',
    alertsTrashCheck: '请查询您的收运日',
    alertsTrashNormal: '本周正常收运',
    alertsTrashFriday: '星期五的收运改到星期六',
    alertsTrashFrom: '从{day}起，收运推迟一天',
    alertsThisWeek: '本周：{change}',
    alertsWeekOf: '{date}当周：{change}',
    alertsUpcoming: '{date}：{change}',
    alertsNoticesHeading: '县政府通知（{count}）',
    alertsNoticesNone: '目前没有县政府通知。',
    alertsNoticesEnglishNote: '县政府通知的正文为英文。',
    alertsLevelNotice: '通知',
    alertsLevelAdvisory: '警示',
    alertsNoticeRegion: '县政府服务通知',
    alertsNoticeDismiss: '关闭县政府通知',
    alertsSignupHeading: '订阅 Alert Montgomery',
    alertsSignupText: '通过短信、电子邮件或语音留言接收县政府的紧急警报。您可以选择关注的地点（如住家、工作地点或孩子的学校）和警报类型（如恶劣天气、停电停水、道路封闭，以及政府机构和学校关闭）。',
    alertsSignupAction: '前往县政府网站注册',
    alertsSignupHelp: '注册时需要帮助？请拨打 311 或 240-777-0311。',
    alertsSignupTranslations: '用中文阅读县政府当前的紧急警报',
    alertsNumbersHeading: '紧急电话与 24 小时危机热线',
    alertsNumber911: '火警、报警和医疗急救',
    alertsNumberPolice: '警方非紧急热线',
    alertsNumberCrisis: '蒙哥马利县 24 小时危机中心',
    alertsNumber988: '全国自杀与危机生命线',
    alertsNumberMc311: 'MC311 县政府服务（150 多种语言）',
    alertsUtilitiesHeading: '停电、供水与风暴问题报告',
    alertsUtilityPepco: 'Pepco：停电',
    alertsUtilityBge: 'BGE：电力与燃气',
    alertsUtilityWssc: 'WSSC Water：供水主管道破裂（全天 24 小时）',
    alertsUtilityGas: 'Washington Gas：燃气异味或泄漏',
    alertsReportStorm: '通过 MC311 报告树木倒伏或道路积水',
    alertsTerms: {
      'Montgomery County': '蒙哥马利县',
      'Northwest Montgomery County': '蒙哥马利县西北部',
      'Central and Southeast Montgomery County': '蒙哥马利县中部和东南部',
      'Libraries': '图书馆',
      'Ride On': 'Ride On',
      'Trash and recycling': '垃圾与回收',
      'Weekday schedule': '工作日时刻表',
      'Saturday schedule': '星期六时刻表',
      'Sunday schedule': '星期日时刻表',
      'Holiday schedule': '节假日时刻表',
      'Weekday schedule, ends at 10 PM': '工作日时刻表，晚上 10:00 结束',
      'Check the holiday schedule': '请查询节假日时刻表',
      'Christmas Eve': '平安夜',
      'Christmas Day': '圣诞节',
      'Christmas Day (observed)': '圣诞节（补休）',
      'New Year’s Eve': '新年前夜',
      'New Year’s Day': '元旦',
      'Martin Luther King Jr. Day': '马丁·路德·金纪念日',
      'Martin Luther King Jr. Day weekend': '马丁·路德·金纪念日周末',
      'Presidents Day': '总统日',
      'Presidents Day weekend': '总统日周末',
      'Easter': '复活节',
      'library staff day': '图书馆员工日',
      'Memorial Day': '阵亡将士纪念日',
      'Memorial Day weekend': '阵亡将士纪念日周末',
      'Juneteenth': '六月节',
      'Juneteenth (observed)': '六月节（补休）',
      'Independence Day': '独立日',
      'Independence Day (observed)': '独立日（补休）',
      'Labor Day': '劳工节',
      'Labor Day weekend': '劳工节周末',
      'Veterans Day': '退伍军人节',
      'Thanksgiving Day': '感恩节',
    },
    departmentsHeading: '县政府部门名录',
    departmentsSubheading: '查看各部门联系电话、TTY 听障专线、办公地址与服务时间。',
    departmentsSelectHint: '选择任一部门，可查看其下属机构、地点和常见问题。',
    departmentsSearchPlaceholder: '按名称或关键词筛选部门',
    newsHeading: '县政府新闻与公告',
    newsSubheading: '官方新闻发布、季节性服务调整及社区公共健康通知。',
    eventsHeading: '近期会议与活动',
    govHeading: '县政府架构与参与',
    govSubheading: '了解县长与县议会工作，参加无障碍公开听证会并关注社区决策。',
    accessibilityHeading: '无障碍与多语言支持',
    accessibilitySubheading: '我们致力于确保所有居民平等获取信息、公共设施和公开会议服务。',
    requestAccommodation: '申请无障碍协助',
    footerAddress: '101 Monroe Street, Rockville, MD 20850',
    footerNote: '马里兰州蒙哥马利县居民门户概念演示，非官方网站。',
    footerConcept: '非官方演示',
    footerDisclaimer: '非官方演示：本网站是用于展示设计的互动原型，不是蒙哥马利县政府的官方网站。如需办理官方服务或提交文件，请访问 {site}。',
    footerSocialLabel: '蒙哥马利县的 {name} 页面',
    footerPopularHubs: '热门主题',
    footerGovernment: '政府与公开资源',
    footerSafetyPolicies: '安全热线与政策',
    footerDocuments: '文件与 PDF 表格',
    footerCareers: '县政府职位招聘',
    footerOpenData: '公开预算与数据',
    footerPublicRecords: '公共记录申请 (MPIA)',
    footerAccessibilityStatement: '无障碍声明',
    footerPrivacyPolicy: '隐私政策与用户权利',
    footerFollowCounty: '关注蒙哥马利县',
    footerBackToTop: '返回顶部',
    footerStaffCms: '员工内容管理后台 (CMS)',
    footerLanguagesNote: '拨打 311 可获口译协助，支持 150 多种语言',
    footerEmergency: '紧急情况',
    footerPoliceNonEmergency: '警方非紧急热线',
    footerCrisisCenter: '24 小时危机中心',
    footerOigHotline: '监察长举报热线 (OIG)',
    footerAllDepartments: '全部 28 个政府部门',
    footerFullSearch: '全站搜索与筛选',
    footerAlertSignup: 'Alert Montgomery 预警订阅',
    footerRegionalCenters: '区域服务中心',
    footerFindCouncilmember: '查找所在选区议员',
    footerTrashSchedule: '垃圾与回收时间表',
    footerMc311Center: 'MC311 客服中心',
    pageHelpQuestion: '您找到需要的信息了吗？',
    pageHelpYes: '找到了',
    pageHelpNo: '没找到',
    pageHelpYesReply: '很高兴能帮到您。',
    pageHelpNoReply: 'MC311 可以帮助您。请拨打 311 或 240-777-0311，周一至周五，上午 7 点至晚上 7 点。请不要挂断，并要求提供口译员。',
    pageHelpMc311: '查看在线请求和电话号码',
    feedbackMessageLabel: '缺少什么内容，或者哪里不清楚？',
    feedbackHint: '此留言会发送给本演示网站的管理团队，而不是 MC311。请勿填写社会安全号码、账号或医疗信息。',
    feedbackContactLabel: '如需回复，请留下电子邮箱或电话（选填）',
    feedbackContactError: '请输入电子邮箱，或带区号的电话号码。',
    feedbackSend: '发送留言',
    feedbackSending: '正在发送…',
    feedbackSent: '谢谢。您的留言已发送给网站团队。',
    feedbackFailed: '您的留言未能发送，请稍后再试。如需立即获得帮助，请拨打 311。',
    mobileHome: '首页',
    mobileServices: '服务',
    mobileSchedule: '收运日',
    menuSubtitle: '居民门户导航',
    menuOpen: '打开导航菜单',
    menuClose: '关闭导航菜单',
    menuSearchLabel: '搜索蒙哥马利县的服务、部门和文件',
    menuSearchPlaceholder: '搜索服务、许可、表格...',
    menuSearchGo: '搜索',
    menuRequestMc311: '联系 MC311',
    menuCall311: '拨打 311',
    menuExplore: '浏览门户',
    menuSections: '门户栏目',
    textSizeDefault: '默认字号',
    textSizeLarge: '大字号',
    textSizeXlarge: '特大字号',
    menuHhsMeta: '食品、Medicaid（医疗补助）、账单',
    menuHousingMeta: '租金上限、维修、补助',
    menuTransitMeta: 'Ride On、停车、路面坑洞',
    menuParksMeta: '21 家分馆、游泳池、康乐',
    menuBusinessMeta: '执照、招标、招聘',
    menuAlertsMeta: '运营状态、天气',
    menuVotingMeta: '选民登记、选票、选票投递箱',
    menuGovMeta: '县议会、预算、开放数据',
  },
};

/** Translates a known value from the alerts data. Anything new shows in English until it is added. */
export function alertTerm(t: TranslationPack, english: string): string {
  return t.alertsTerms[english] ?? english;
}
