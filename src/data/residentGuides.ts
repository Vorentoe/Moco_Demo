import { EVERYDAY_GUIDES } from './everydayGuides.ts';
import { NEIGHBORHOOD_GUIDES } from './neighborhoodGuides.ts';
import { oldSiteUrl } from './oldSiteLinks.ts';
import type { GuidePage } from './residentPages.ts';

/**
 * Pages for tasks that do not repeat like a bus route or a garage. Each has its own sections.
 * Facts were read on the `checkedOn` date from the page in `sourceUrl` and the county pages under it.
 */
const MC311_PHONE = '240-777-0311';
const HOUSING_HUB = { label: 'Housing', to: '#housing' };
const HEALTH_HUB = { label: 'Food and health', to: '#hhs' };
const RENT_HELP = { label: 'Rent help and eviction', url: '/housing/rent-help' };
const TENANT_RIGHTS = { label: 'Tenant rights and landlord disputes', url: '/housing/tenant-rights' };
const FOOD = { label: 'Food help', url: '/health/food' };
const BENEFITS = { label: 'SNAP, cash help and Medicaid', url: '/health/benefits' };

export const RESIDENT_GUIDES: GuidePage[] = [
  ...EVERYDAY_GUIDES,
  ...NEIGHBORHOOD_GUIDES,
  {
    kind: 'guide',
    path: '/housing/rent-help',
    hub: HOUSING_HUB,
    title: 'Rent help and eviction',
    summary: 'If you could lose your home, the county may help you pay rent, a security deposit or a utility bill.',
    searchTerms: 'evicted evict behind on rent emergency assistance sheriff notice court security deposit utility shut off',
    notice: 'Have a court judgment or a red-and-white notice from the sheriff? Call 311 now and ask for Housing Stabilization Services.',
    who: 'Montgomery County residents with a household income at or below 60% of the area median. For eviction help, you also cannot have received an eviction prevention grant in the past 12 months.',
    need: [
      'Photo ID for every adult in the household.',
      'Bank and cash app statements for the last 30 days, for every account.',
      'Proof of income for the last 30 days, for every adult.',
      'Proof of expenses, such as rent, utility, phone, car and child care bills.',
      'For eviction: a court summons, judgment or writ, or a notice to vacate or not renew from your landlord that can be verified. Proof of condemnation or foreclosure also counts.',
      'For eviction: a current rental ledger showing what you owe.',
      'For a security deposit or first month’s rent: your welcome letter and lease.',
      'A signed release form, so staff can contact your landlord or utility company. You can sign it at the office.',
    ],
    steps: [
      { title: 'Gather every document', text: 'Staff cannot accept an application with documents missing. Files must be PDFs, not screenshots.' },
      { title: 'Go to an office in person', text: 'Sign in by 4:30 PM. If a disability makes this hard, call 311 to ask for another way to apply.' },
      { title: 'Work with your case worker', text: 'They tell you which funds you qualify for, including state and partner programs. Keep your voicemail set up and check your email.' },
    ],
    sections: [
      {
        title: 'Where to apply',
        text: ['Offices are open Monday to Friday, 8:30 AM to 5 PM.'],
        facts: [
          ['Silver Spring', '8818 Georgia Avenue, Silver Spring, MD 20910'],
          ['Rockville', '1301 Piccard Drive, 2nd floor, Rockville, MD 20850'],
          ['Germantown', '12900 Middlebrook Road, 2nd floor, Germantown, MD 20874'],
        ],
      },
      {
        title: 'What else the county looks at',
        items: [
          'You use your own money toward the need, if you can.',
          'You can show that you will be able to pay the bill from now on.',
          'There is a plan to keep the emergency from happening again.',
        ],
      },
      {
        title: 'If your landlord takes you to court',
        items: [
          'Go to your court date. If you miss it, the judge will likely rule for your landlord.',
          'A complaint to the county does not stop a court case.',
          'Only the District Court and the Sheriff can evict you. Your landlord cannot lock you out or remove your things without them.',
          'In most unpaid rent cases, you can stop the eviction by paying the full judgment before the Sheriff carries it out. Pay by cash, certified check or money order, get a receipt, and confirm with the Sheriff that the eviction is canceled.',
          'That may not work if you had three or more judgments for unpaid rent in the past 12 months.',
          'You have 4 days to appeal a judgment for unpaid rent, and 10 days for other eviction cases.',
          'To ask if an eviction is scheduled for your address, call the Sheriff at 240-777-7130.',
        ],
      },
      {
        title: 'If you disagree with a decision',
        text: ['Ask your case worker for an Administrative Review Form. You must include new documents that support your case. A supervisor reviews it.'],
      },
      {
        title: 'Other places to ask',
        text: ['If you live in Gaithersburg, Rockville or Takoma Park, your city may also help.'],
        links: [
          { label: 'City of Gaithersburg', url: 'https://www.gaithersburgmd.gov/services/community-services/community-assistance-resources' },
          { label: 'City of Rockville', url: 'https://www.rockvillemd.gov/377/Financial-Assistance' },
          { label: 'City of Takoma Park', url: 'https://takomaparkmd.gov/2412/Eviction-Rental-Assistance' },
          { label: 'Housing Opportunities Commission, for long-term vouchers', url: 'https://www.hocmc.org/' },
          { label: 'Maryland Legal Aid', url: 'https://www.mdlab.org/' },
          { label: 'CASA legal services', url: 'https://wearecasa.org/legal-services-md/' },
          { label: 'Housing Initiative Partnership', url: 'https://hiphomes.org/' },
          { label: 'Latino Economic Development Center', url: 'https://www.ledcmetro.org/tenantservices' },
          { label: 'Montgomery County Renters Alliance', url: 'https://www.rentersalliance.org/' },
        ],
      },
    ],
    goodToKnow: [
      'The same office can help you find a new home, stop a utility shut-off or restore service. It also has burial assistance grants.',
      'If your situation changes and you do not know your case worker, leave a message at 240-777-4550.',
    ],
    cost: 'Free to apply.',
    action: { label: 'Call 311', url: 'tel:311' },
    links: [TENANT_RIGHTS, { label: 'Email Housing Stabilization Services', url: 'mailto:HSS@montgomerycountymd.gov' }],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('evictionHelp'),
    checkedOn: '2026-12-23',
    departmentId: 'dhhs',
    replaces: [
      '/department-health-human-services/about-us/services-end-prevent-homelessness/housing-stabilization-services',
    ],
  },
  {
    kind: 'guide',
    path: '/housing/tenant-rights',
    hub: HOUSING_HUB,
    title: 'Tenant rights and landlord disputes',
    summary: 'Learn the rules on rent increases, entry and security deposits, and get free help from the county to settle a dispute.',
    searchTerms: 'renter lease deposit landlord complaint repairs entry notice olta handbook',
    who: 'Tenants and landlords in Montgomery County. If you rent in Rockville or Gaithersburg, contact the city instead.',
    need: [
      'Your name, address, phone numbers and email.',
      'The other person’s name, address, phone number and email. The county cannot process a complaint without them.',
      'The address and type of the rental home.',
      'What happened, and what you want done about it.',
    ],
    steps: [
      { title: 'Ask the county first', text: 'Call 311 or email Landlord-Tenant Affairs to learn which rules apply.' },
      { title: 'Contact the other person', text: 'Try to settle it between you.' },
      { title: 'File a complaint', text: 'File online, then send the other person a copy.' },
      { title: 'Work with the investigator', text: 'A neutral investigator reviews documents, talks to both sides and tries to reach an agreement.' },
      { title: 'Go to a hearing, if needed', text: 'If there is no agreement and the law may have been broken, the case can go to the Commission on Landlord-Tenant Affairs.' },
    ],
    sections: [
      {
        title: 'Your main rights',
        items: [
          'Read the lease anywhere you choose before you sign it.',
          'Get at least 90 days’ notice of a rent increase.',
          'Get at least 60 days’ notice if your landlord will not renew your lease.',
          'Get at least 24 hours’ notice before anyone enters your home, except in an emergency.',
          'Have window guards installed if a child under 11 lives with you, or if you ask for them.',
          'Form or join a tenant organization and meet in the building.',
          'Report a housing code problem without giving your name.',
        ],
      },
      {
        title: 'Security deposits',
        items: [
          'For leases signed on or after October 1, 2024, the most a landlord can charge is one month’s rent, including any pet deposit.',
          'Your landlord must give you a written receipt.',
          'Within 45 days after you move out, your landlord must return the deposit with interest, or send you a written list of damages and what the repairs cost.',
          'You do not pay for ordinary wear and tear, such as faded or chipped paint.',
          'If you leave before your lease ends, write to your landlord to ask for the deposit.',
        ],
        links: [{ label: 'Work out the interest on your deposit', url: 'https://dhcd.maryland.gov/Pages/RSDCalculator/Default.aspx' }],
      },
      {
        title: 'Your responsibilities',
        items: [
          'Pay rent on time.',
          'Report repairs to your landlord in writing.',
          'Keep the home clean and safe.',
          'Get written approval before you get a pet or sublet.',
          'When you move out, take your things, leave the home clean and return the keys.',
        ],
      },
    ],
    goodToKnow: [
      'A complaint to the county does not stop an eviction case. Go to every court date.',
      'The county will not investigate a dispute that is already in court.',
      'If the county orders repairs and your landlord misses the deadline, you may be able to make them and take the cost off your rent. Get written permission from the county first.',
    ],
    time: 'You should get a case number and an investigator within about 10 days.',
    cost: 'Free.',
    action: { label: 'File a complaint online', url: 'https://apps.montgomerycountymd.gov/DHCA-OLTA/' },
    links: [
      RENT_HELP,
      { label: 'Check a rent increase', url: '/housing#rent' },
      { label: 'Email Landlord-Tenant Affairs', url: 'mailto:OLTA.Intake@montgomerycountymd.gov' },
      { label: 'Free mediation for cases in court', url: 'https://crcmc.org/' },
      { label: 'District Court Help Center', url: 'https://www.courts.state.md.us/helpcenter/inperson/dc' },
    ],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('landlordTenantOffice'),
    checkedOn: '2026-12-23',
    departmentId: 'dhca',
  },
  {
    kind: 'guide',
    path: '/health/benefits',
    hub: HEALTH_HUB,
    title: 'SNAP, cash help and Medicaid',
    summary: 'Apply for help with food, money and health insurance, online or at a county office.',
    searchTerms: 'food stamps ebt independence card tca temporary cash assistance medical assistance ma apply office social services',
    who: 'Each program has its own rules, based mostly on household size and income. Some immigrants who are not U.S. citizens can get SNAP.',
    need: [
      'Proof of who you are, such as a photo ID.',
      'Your Social Security number. You do not need the card.',
      'Proof of income, such as two recent pay stubs or your tax return.',
      'For SNAP: proof of where you live, and proof of immigration status if you were born outside the U.S.',
      'For Medicaid: proof of citizenship, such as a birth certificate or passport.',
    ],
    steps: [
      { title: 'Apply', text: 'Apply for SNAP online, by mail, by fax or in person. Apply for Medicaid online, by phone or in person.' },
      { title: 'Save your reference number', text: 'You need it to track an online application.' },
      { title: 'Do your interview', text: 'SNAP requires one. You may be asked for more documents afterward.' },
    ],
    sections: [
      {
        title: 'What each program does',
        facts: [
          ['SNAP', 'Monthly money for food, once called food stamps. It comes on an Independence Card, which arrives by mail.'],
          ['Temporary Cash Assistance (TCA)', 'Cash and job help for families with children. You must also apply for child support and complete a substance use screening within 30 days of applying.'],
          ['Medicaid (Medical Assistance)', 'Pays for doctor and hospital care, prescriptions, mental health care and more.'],
        ],
        links: [{ label: 'See if your household may qualify', url: '/health#finder' }],
      },
      {
        title: 'SNAP and cash help offices',
        facts: [
          ['Silver Spring', '8818 Georgia Avenue, 20910. Monday to Friday, 8:30 AM to 5 PM. Limited services on Tuesday until 7 PM.'],
          ['Rockville', '1301 Piccard Drive, 20850. Monday to Friday, 8 AM to 5 PM.'],
          ['Germantown', '12900 Middlebrook Road, 20874. Monday to Friday, 7:45 AM to 5 PM.'],
          ['TESS Center, for SNAP forms', '8513 Piney Branch Road, Silver Spring, 20901. Call 311 for hours.'],
        ],
      },
      {
        title: 'Medicaid offices',
        text: ['You can also call Maryland Health Connection at 855-642-8572, or TTY 855-642-8573.'],
        facts: [
          ['Silver Spring', '8630 Fenton Street, 10th floor, 20910, or 8818 Georgia Avenue, 2nd floor, 20910'],
          ['Rockville', '1401 Rockville Pike, 1st floor, 20852'],
          ['Germantown', '12900 Middlebrook Road, 2nd floor, 20874'],
        ],
        links: [{ label: 'Apply for Medicaid on Maryland Health Connection', url: 'https://www.marylandhealthconnection.gov/' }],
      },
    ],
    goodToKnow: [
      'For help filling in a SNAP application, call the county’s Navigation Team at 240-777-4141.',
      'You can have an interpreter. A child cannot interpret for you.',
      'If you get Supplemental Security Income (SSI), apply for Medicaid at a local office.',
    ],
    cost: 'Free to apply.',
    action: { label: 'Apply for SNAP or cash help', url: 'https://benefits.maryland.gov/home/' },
    links: [FOOD, RENT_HELP],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('benefitsOffices'),
    checkedOn: '2026-12-23',
    departmentId: 'dhhs',
  },
  {
    kind: 'guide',
    path: '/health/food',
    hub: HEALTH_HUB,
    title: 'Food help',
    summary: 'Find free groceries, hot meals and food delivery near you.',
    searchTerms: 'pantry food bank hungry groceries diapers meals on wheels senior lunch hub',
    who: 'Anyone who needs food. Some places serve only certain ZIP codes or ages.',
    sections: [
      {
        title: 'Community food hubs',
        text: ['Hubs give out food, and most also have diapers. Call before you go, because days and rules can change.'],
        facts: [
          ['Germantown and Upcounty', 'UpCounty Hub, 12900 Middlebrook Road. Drive-through on scheduled days, and weekly delivery. Call 240-912-1077.'],
          ['Gaithersburg and Montgomery Village', 'Community Hope Center, 13 Firstfield Road. By appointment. Call 301-793-3321.'],
          ['Rockville', 'Interfaith Works, 751 Twinbrook Parkway. By appointment, Tuesday to Saturday. Call 301-424-3796.'],
          ['Olney, Aspen Hill and Glenmont', 'Harvest Intercontinental Church, 16227 Batchelors Forest Road. Drive-through on Saturday, 9 to 11 AM, with no appointment. Call 240-934-2885, or 301-512-5255 in Spanish.'],
          ['Wheaton', 'Hughes United Methodist Church, 10700 Georgia Avenue. Walk up on Tuesday, 9:30 AM to noon. Seniors on Wednesday, 9:30 to 11 AM. Call 301-949-8383.'],
          ['Silver Spring, Long Branch and Takoma Park', 'Clifton Park Baptist Church, 8818 Piney Branch Road. Walk in on Wednesday, 11 AM to 2 PM. First come, first served. Call 301-891-9512.'],
          ['East County', 'Kingdom Fellowship AME Church, 11710 Beltsville Drive. Food on Saturday at 9 AM at the East County Recreation Center, and at other sites on other days. Call 240-707-1085.'],
        ],
      },
      {
        title: 'Hot meals',
        facts: [
          ['Bethesda Cares', 'Free lunch Monday to Friday, 11 AM to noon, at the Church in Bethesda, 5033 Wilson Lane. No ID needed. Call 301-907-9244.'],
          ['Shepherd’s Table', 'Free meals in Silver Spring for anyone. Call 301-585-6463.'],
          ['The Lord’s Table', 'Free meals in Gaithersburg for anyone. Children must come with an adult.'],
        ],
        links: [
          { label: 'Shepherd’s Table meal times', url: 'https://www.shepherdstable.org/daily-meals/' },
          { label: 'The Lord’s Table meal times', url: 'https://www.lordstablesoupkitchen.org/contact' },
        ],
      },
      {
        title: 'Food brought to your home',
        items: [
          'Manna Food Center: 301-424-1130.',
          'So What Else, for emergency deliveries: text 240-705-4345.',
          'If you cannot cook because of age, illness or disability, ask about Meals on Wheels at Aging and Disability Services: 240-777-3000. Many groups charge a fee.',
          'If you are 60 or older and can pay but cannot shop, The Senior Connection shops for you: 301-962-0820.',
        ],
      },
      {
        title: 'For children and older adults',
        items: [
          'WIC gives food and support to people who are pregnant, new mothers, babies and young children who qualify: 301-762-9426.',
          'Adults 60 and older can get a free lunch at a senior center. Sign up first: 240-777-4925.',
        ],
        links: [{ label: 'Apply for free or reduced-price school meals', url: 'https://www.myschoolapps.com/Application' }],
      },
    ],
    cost: 'Most food help is free. Some home-delivered meals have a fee.',
    action: { label: 'Find food on a map', url: 'https://mocofoodcouncil.org/map/' },
    links: [BENEFITS, { label: 'Walk-in food sites and food calendar on the county site', url: oldSiteUrl('foodHelp') }],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('foodHelp'),
    checkedOn: '2026-12-23',
    departmentId: 'dhhs',
  },
  {
    kind: 'guide',
    path: '/ride-on/fares',
    hub: { label: 'Transportation', to: '#transit' },
    title: 'Ride On fares',
    summary: 'Ride On, Ride On extRa, Ride On Flex and Flash buses are free for everyone.',
    searchTerms: 'bus fare cost smartrip pass transfer senior disability youth kids ride free metrobus',
    who: 'Everyone. You do not need a card or a pass to ride.',
    sections: [
      {
        title: 'If you transfer to Metro',
        text: ['Metrobus and Metrorail still charge a fare. Use a SmarTrip card, because the discount does not work with cash.'],
        facts: [
          ['Metrobus to Metrobus', 'Free within 2 hours'],
          ['Metrorail to Metrobus', '50 cents for seniors and people with disabilities'],
          ['Ride On to a Metro Express bus', 'Full Express fare'],
        ],
        links: [{ label: 'See Metro fares', url: 'https://www.wmata.com/fares/basic.cfm' }],
      },
      {
        title: 'Who can ride some Metrobus routes free',
        text: ['On routes M12, M20, M22, M42, M44, M52, M54, M60, M6X, M70, M82, P30 and P31, seniors and people with disabilities ride free. Tap your card on the farebox.'],
        items: [
          'Adults 65 and older, with a Senior SmarTrip card, or a Medicare card and photo ID.',
          'People with disabilities, with a Reduced Fare SmarTrip card, and their attendants.',
          'MetroAccess customers with ID, and a companion, ride free at all times.',
          'Youth 18 and under also ride select Metrobus routes free.',
        ],
        links: [
          { label: 'Get a Metro disability card', url: 'https://www.wmata.com/service/accessibility/reduced-fare.cfm' },
          { label: 'Read about MetroAccess', url: 'https://www.wmata.com/service/accessibility/metro-access/' },
        ],
      },
    ],
    goodToKnow: [
      'You may still need a pass on other systems, such as a Metrobus 7-Day Regional Bus Pass, a MARC pass or an MTA Commuter Bus pass.',
      'For a lost or stolen SmarTrip card, call Metro at 888-762-7874.',
    ],
    cost: 'Free since June 29, 2025.',
    action: { label: 'Find your bus route', url: '/ride-on/routes' },
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('rideOnFares'),
    checkedOn: '2026-12-23',
    departmentId: 'dot',
  },
  {
    kind: 'guide',
    path: '/permits/status-inspections-fees',
    hub: { label: 'Permits for home projects', to: '#/permits/home-projects' },
    title: 'Permit status, inspections and fees',
    summary: 'Track a home permit, schedule an inspection and estimate what you will pay.',
    searchTerms: 'dps building permit fee inspector schedule inspection status deck fence pool solar shed cost',
    who: 'Homeowners and contractors with a home building project.',
    steps: [
      { title: 'Check your permit', text: 'Search by permit number to see where it is.' },
      { title: 'Find your inspector', text: 'Look up their name and phone number.' },
      { title: 'Schedule or cancel an inspection', text: 'You can do this online for home building permits.' },
    ],
    sections: [
      {
        title: 'Common project fees',
        text: ['From July 1, 2026 to June 30, 2027. Use these to estimate. The county sets the final fee when it issues the permit.'],
        facts: [
          ['Fence', '$89.54'],
          ['Deck, 500 square feet or less', '$223.87'],
          ['Deck, more than 500 square feet', '$0.88305 per square foot'],
          ['Shed or other accessory building, 200 square feet or less', '$136.80'],
          ['Larger accessory building', '$0.88305 per square foot'],
          ['Solar panels, including rooftop', '$261.18'],
          ['Rooftop solar referred back', '$130.59'],
          ['In-ground pool, with fence', '$360.68'],
          ['Above-ground pool, with fence', '$267.40'],
          ['Retaining wall', '$223.87'],
          ['Demolition', '$180.34'],
          ['Addition', '$0.88305 per square foot'],
          ['Alteration or repair', '$0.783545 per square foot'],
        ],
      },
      {
        title: 'New homes',
        facts: [
          ['Detached, first 5,000 square feet', '$0.88305 per square foot'],
          ['Detached, area above 5,000 square feet', '$0.3731 per square foot'],
          ['Attached', '$1,741.21'],
          ['Attached, affordable unit (MPDU)', '$1,243.72'],
        ],
      },
      {
        title: 'Filing and other fees',
        facts: [
          ['Filing fee, new building', 'Half the permit fee or $870.61, whichever is more'],
          ['Filing fee, addition, alteration or repair', 'Half the permit fee or $329.59, whichever is more'],
          ['Plan changes, new or addition', '$0.8830 per square foot'],
          ['Plan changes, alteration or repair', '$0.78 per square foot of the changed area or the filing fee, whichever is more'],
          ['Changes to an application', '$60.94'],
          ['More time for an application', '15% of the filing fee'],
          ['More time for a permit', '15% of the total permit fee'],
          ['First inspection of work done without a permit', '$186.55'],
          ['Partial inspection you ask for', '$120.64'],
          ['Another inspection after two failed ones', '$120.64'],
        ],
      },
    ],
    goodToKnow: ['Electrical, mechanical, well and septic work have separate fees. Call 311 to ask.'],
    cost: 'Depends on the project. A fence permit is $89.54.',
    action: {
      label: 'Check permit status',
      url: 'https://permittingservices.montgomerycountymd.gov/DPS/online/eSearch.aspx?by=TypeAPNo&SearchType=PermitStatus',
    },
    links: [
      {
        label: 'Schedule or cancel an inspection',
        url: 'https://permittingservices.montgomerycountymd.gov/DPS/online/eSearch.aspx?by=TypeAPNo&SearchType=InspRequest',
      },
      { label: 'Find your inspector', url: 'https://permittingservices.montgomerycountymd.gov/DPS/online/Inspectors.aspx' },
      { label: 'Permits for home projects', url: '/permits/home-projects' },
    ],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('permitFees'),
    checkedOn: '2026-12-23',
    departmentId: 'dps',
    replaces: ['/department-permitting-services/fees/residential-building-fees'],
  },
  {
    kind: 'guide',
    path: '/immigrants',
    title: 'Immigrant services',
    summary: 'Get help finding food, housing, legal help, English classes and more at the Gilchrist Immigrant Resource Center.',
    searchTerms: 'gilchrist immigration citizenship naturalization esol english class lawyer legal newcomer',
    who: 'Immigrants and other newcomers. Staff can help any county resident find services.',
    steps: [
      { title: 'Call or walk in', text: 'Call 240-777-4940, Monday to Friday, 9 AM to 5 PM. If no one answers, leave a message. You do not need an appointment to visit.' },
      { title: 'Say what you need', text: 'Staff connect you with county and nonprofit services, such as food, health care, housing, jobs and legal help.' },
    ],
    sections: [
      {
        title: 'Locations and hours',
        text: ['Holiday hours: Gaithersburg closes at 5 PM on December 24, 2026. All offices are closed from December 25 to January 1. The phone line is open December 28 to 31.'],
        facts: [
          ['Wheaton', '11002 Veirs Mill Road, Suite 506, 20902. Monday to Thursday, 9 AM to 5 PM. Call 240-777-4941.'],
          ['Gaithersburg', 'Gaithersburg Library, 2nd floor, 18330 Montgomery Village Avenue, 20879. Tuesday and Thursday, 3 to 8 PM. Wednesday and Friday, 10 AM to 3 PM. Call 240-777-4960.'],
          ['East County', '3300 Briggs Chaney Road, Silver Spring, 20904. Tuesday, 9 AM to 5 PM. Thursday, 9 AM to 1 PM. Call 240-777-8406.'],
        ],
      },
      {
        title: 'English classes',
        items: [
          'For county residents 18 and older.',
          'Classes are free or low-cost. Most are online, and space is limited.',
          'Drop-in conversation classes are free, with no sign-up. They are for intermediate and advanced speakers.',
        ],
      },
      {
        title: 'Becoming a U.S. citizen',
        text: ['In general, you must:'],
        items: [
          'Be 18 or older.',
          'Have been a permanent resident for at least 5 years, or 3 years if you are married to a U.S. citizen.',
          'Have lived in the U.S. for that time, and been here for at least half of it.',
          'Read, write and speak basic English, and pass a test on U.S. history and government. Some people do not have to, because of age or disability.',
          'Be a person of good moral character.',
          'Take an oath to the United States.',
        ],
        links: [{ label: 'See exceptions to the English and history tests', url: 'https://www.uscis.gov/citizenship/exceptions-and-accommodations' }],
      },
      {
        title: 'Legal help',
        links: [
          { label: 'Free in-person legal clinics', url: 'https://barmont.org/page/In-PersonLegalClinics' },
          { label: 'Clínicas legales gratuitas (Español)', url: 'https://barmont.org/page/ClinicasLegalesPresenciales' },
          { label: 'Find an immigration lawyer', url: 'https://ailalawyer.com/' },
        ],
      },
    ],
    cost: 'Help finding services is free. Some classes have a small fee.',
    action: { label: 'Call 240-777-4940', url: 'tel:2407774940' },
    links: [
      FOOD,
      BENEFITS,
      RENT_HELP,
      { label: 'How to use 311 in your language', url: '/mc311' },
      { label: 'Email the Gilchrist Center', url: 'mailto:GilchristCenter@montgomerycountymd.gov' },
    ],
    phone: '240-777-4940',
    sourceUrl: oldSiteUrl('gilchristCenter'),
    checkedOn: '2026-12-23',
    departmentId: 'gilchrist',
  },
];
