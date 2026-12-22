import type { CountyDepartment } from '../types/county';
import { COUNTY_IMAGES } from './countyData';

export const DEPARTMENT_CATEGORIES = [
  'All',
  'Health & Social',
  'Transit & Roads',
  'Safety & Justice',
  'Environment & Property',
  'Business & Consumer',
  'Parks & Libraries',
  'Government',
] as const;

export const ALL_DEPARTMENTS: CountyDepartment[] = [
  {
    id: 'dhhs',
    name: 'Health and Human Services',
    abbreviation: 'DHHS',
    mission: 'Public health clinics, aging & disability services, food assistance, and crisis support.',
    phone: '240-777-0311',
    tty: '301-251-4850',
    email: 'hhs.info@montgomerycountymd.gov',
    address: '401 Hungerford Drive, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 42,
    category: 'Health & Social',
    heroImage: COUNTY_IMAGES.heroCivic,
    heroImageAlt: 'Accessible Montgomery County civic center plaza with sunlit walkways and green oak trees.',
    overview:
      'The Department of Health and Human Services (DHHS) connects Montgomery County residents of every age and background with essential public health care, family stability programs, food and utility support, and services for older adults and people with disabilities.',
    divisions: [
      {
        name: 'Aging and Disability Services',
        description: 'Care management, senior nutrition, home-delivered meals, and community living support for older adults and residents with disabilities.',
        contact: '240-777-3000',
      },
      {
        name: 'Public Health Services',
        description: 'Immunization clinics, maternal and child health, school health services, and community disease prevention.',
        contact: '240-777-1755',
      },
      {
        name: 'Behavioral Health and Crisis Services',
        description: '24-hour mobile crisis response, mental health counseling referrals, and substance use recovery navigation.',
        contact: '240-777-4000',
      },
      {
        name: 'Child, Youth and Family Services',
        description: 'Child welfare protection, early childhood care support, and family preservation programs.',
        contact: '240-777-4417',
      },
    ],
    programs: [
      {
        title: 'Maryland Energy Assistance Program',
        description: 'Helps income-eligible households reduce winter heating and electric utility bills.',
        eligibility: 'Based on household size and income',
        actionLabel: 'Request energy aid intake',
        mc311Topic: 'Health & Energy Assistance Referral',
      },
      {
        title: 'Food Assistance & SNAP Navigation',
        description: 'Bilingual staff help families enroll in SNAP, WIC, and local neighborhood food hubs.',
        eligibility: 'Open to Montgomery County residents',
        actionLabel: 'Ask for food support callback',
        mc311Topic: 'Health & Energy Assistance Referral',
      },
      {
        title: '24/7 Crisis Center',
        description: 'Immediate walk-in and phone behavioral health support with no appointment required.',
        eligibility: 'Free and confidential for all residents',
      },
    ],
    locations: [
      {
        name: 'DHHS Headquarters',
        address: '401 Hungerford Drive, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Step-free entrance · Accessible parking · Near Rockville Metro',
      },
      {
        name: 'Silver Spring Regional Center',
        address: '8818 Georgia Avenue, Silver Spring, MD 20910',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Elevator access · Interpreter services on request',
      },
      {
        name: 'Upcounty Regional Services Center',
        address: '12900 Middlebrook Road, Germantown, MD 20874',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'ADA entrance · Ground-floor intake desks',
      },
    ],
    faqs: [
      {
        question: 'Can I speak with someone in a language other than English?',
        answer: 'Yes. Call 311 (or 240-777-0311) for live phone interpretation in over 150 languages, or request an in-person interpreter when scheduling an intake visit.',
      },
      {
        question: 'Who should I call for an immediate mental health crisis?',
        answer: 'Call the Montgomery County Crisis Center 24/7 at 240-777-4000, dial 988 for the Suicide & Crisis Lifeline, or call 911 in a life-threatening emergency.',
      },
      {
        question: 'Do I need an appointment to apply for energy or food assistance?',
        answer: 'Applying online or requesting a callback through MC311 is fastest. Walk-in hours are also offered at regional service centers during business days.',
      },
    ],
    accessibilityNote: 'ASL interpreters, Braille/large-print forms, and accessible intake rooms are available at all DHHS clinics and regional offices.',
    languagesNote: 'Multilingual staff and live interpretation in 150+ languages via MC311.',
    featuredServiceIds: ['health-assistance', 'housing-tenant'],
    mc311Topic: 'Health & Energy Assistance Referral',
    responseNote: 'Standard inquiries receive a response within 2 business days; crisis lines answer 24/7.',
    relatedIds: ['dhca', 'rec', 'oemhs'],
  },
  {
    id: 'dot',
    name: 'Department of Transportation',
    abbreviation: 'MCDOT',
    mission: 'Ride On transit, Flash BRT, roads, sidewalks, bridges, traffic signals, and public parking.',
    phone: '240-777-7155',
    tty: '301-251-4850',
    email: 'mcdot.director@montgomerycountymd.gov',
    address: '101 Monroe Street, 10th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:00 AM – 4:30 PM',
    servicesCount: 28,
    category: 'Transit & Roads',
    heroImage: COUNTY_IMAGES.transitBus,
    heroImageAlt: 'Accessible electric Ride On transit bus deploying its boarding ramp for a senior passenger in a Maryland town center.',
    overview:
      'MCDOT plans, builds, and maintains the county’s transportation network—operating Ride On and Flash bus rapid transit, maintaining over 5,200 lane miles of roads, managing public parking garages, and advancing Vision Zero safety improvements.',
    divisions: [
      {
        name: 'Transit Services (Ride On & Flash)',
        description: 'Daily fixed-route buses, Flash BRT corridors, zero-emission fleet upgrades, and zero-fare service for all riders.',
        contact: '240-777-0311',
      },
      {
        name: 'Highway Services',
        description: 'Pavement resurfacing, pothole repair, snow removal, leaf collection, storm drains, and fallen tree clearing.',
        contact: '240-777-7623',
      },
      {
        name: 'Traffic Engineering and Operations',
        description: 'Traffic signals, accessible pedestrian countdown signals, school zone safety, and streetlight maintenance.',
        contact: '240-777-2190',
      },
      {
        name: 'Parking Management',
        description: 'Public parking garages, lots, metered spaces, EV charging bays, and accessible parking enforcement.',
        contact: '240-777-8740',
      },
    ],
    programs: [
      {
        title: 'Zero-Fare Ride On & Flash',
        description: 'Ride On, Ride On extRa, Flex, and Flash buses are free for everyone. Youth, seniors 65+, and riders with disabilities can also ride select Metrobus routes free.',
        eligibility: 'No card needed on Ride On or Flash; free Metrobus rides need an eligible SmarTrip card',
        actionLabel: 'Ask about SmarTrip cards',
        mc311Topic: 'Ride On Bus Stop or Accessibility',
      },
      {
        title: 'Sidewalk & ADA Curb Ramp Repair',
        description: 'Upgrades broken sidewalks, tactile warning strips, and intersections for safer wheelchair and stroller travel.',
        eligibility: 'County-maintained roadways',
        actionLabel: 'Report sidewalk hazard',
        mc311Topic: 'Pothole or Sidewalk Repair',
      },
      {
        title: 'Vision Zero Pedestrian Safety',
        description: 'Safe Routes to School audits, protected bike lanes, and high-visibility crosswalk lighting.',
        eligibility: 'Countywide',
      },
    ],
    locations: [
      {
        name: 'MCDOT Executive Offices',
        address: '101 Monroe Street, 10th Floor, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:00 AM – 4:30 PM',
        accessibility: 'Elevator access · Accessible public restrooms',
      },
      {
        name: 'TRiPS Mobile Commuter Store',
        address: 'Serving Silver Spring, Bethesda & regional transit hubs',
        hours: 'Schedule varies weekly',
        accessibility: 'Low-floor mobile counter for SmarTrip & fare cards',
      },
    ],
    faqs: [
      {
        question: 'Are all Ride On buses wheelchair accessible?',
        answer: 'Yes. Every Ride On bus is equipped with a kneeling low floor, deployable ramp, securement spaces, and audible stop announcements.',
      },
      {
        question: 'How quickly are potholes repaired after I report one?',
        answer: 'Emergency hazards are prioritized immediately; routine pothole reports are typically inspected and patched within 5 business days depending on weather.',
      },
      {
        question: 'Where do I pay or contest a Montgomery County parking ticket?',
        answer: 'Use the Pay a Parking Ticket service on this portal or contact Parking Management at 240-777-8740 before the due date printed on your citation.',
      },
    ],
    accessibilityNote: 'Report damaged curb ramps, broken accessible pedestrian signals, or obstructed bus stops directly through MC311 for priority routing.',
    languagesNote: 'Transit advisories and bus schedules are supported in 150+ languages by dialing 311.',
    featuredServiceIds: ['ride-on-transit', 'pothole-road', 'parking-ticket'],
    mc311Topic: 'Pothole or Sidewalk Repair',
    responseNote: 'Emergency roadway hazards are routed 24/7 through MC311 and Police non-emergency.',
    relatedIds: ['dep', 'dgs', 'police'],
  },
  {
    id: 'mcpl',
    name: 'Montgomery County Public Libraries',
    abbreviation: 'MCPL',
    mission: '21 public branches providing free reading materials, computers, Wi-Fi, and lifelong learning.',
    phone: '240-777-0002',
    tty: '301-251-4850',
    email: 'library@montgomerycountymd.gov',
    address: '21 Maryland Avenue, Suite 310, Rockville, MD 20850',
    // Hours, checked Dec 22, 2026: https://www.montgomerycountymd.gov/montgomery-county-public-libraries/library-locations
    // Accessibility: https://www.montgomerycountymd.gov/montgomery-county-public-libraries/accessibility-inclusion-library
    hours: 'Most branches: Mon–Thu 10 AM – 8 PM · Fri–Sat 10 AM – 6 PM · Some open Sun 10 AM – 6 PM',
    servicesCount: 19,
    category: 'Parks & Libraries',
    heroImage: COUNTY_IMAGES.libraryCommunity,
    heroImageAlt: 'Sunlit Montgomery County public library interior with accessible aisles, wooden bookshelves, and diverse residents reading.',
    overview:
      'Montgomery County Public Libraries welcomes over 4 million visitors each year across 21 neighborhood branches—offering free books, digital media, assistive reading workstations, ESOL conversation clubs, job-search help, and public meeting rooms.',
    divisions: [
      {
        name: 'Branch Services (21 Locations)',
        description: 'Everyday borrowing, study rooms, printing, public computers, free Wi-Fi, and neighborhood programming.',
        contact: '240-777-0002',
      },
      {
        name: 'Books @ Home',
        description: 'Free mail delivery of print books, books on CD, and DVDs for residents who can’t visit a branch because of a disability, health issue, or frailty.',
        contact: '240-777-0002',
      },
      {
        name: 'Collection & Digital Media',
        description: 'eBooks, downloadable audiobooks, streaming courses, museum passes, and multilingual children’s books.',
      },
    ],
    programs: [
      {
        title: 'Digital Literacy & Tech Tutoring',
        description: 'One-on-one help with smartphones, laptops, online county services, and telehealth visits.',
        eligibility: 'Free · Walk-in or scheduled sessions',
        actionLabel: 'Ask about branch tech help',
        mc311Topic: 'Library Branch or Card Help',
      },
      {
        title: 'English Conversation & ESOL Circles',
        description: 'Relaxed weekly small groups led by volunteers for adult learners practicing English.',
        eligibility: 'Free · No registration required at most branches',
      },
      {
        title: 'Library of Things & Mobile Hotspots',
        description: 'Borrow Wi-Fi hotspots, Chromebooks, radon detectors, and accessibility kits.',
        eligibility: 'Active MCPL library card',
      },
    ],
    locations: [
      {
        // https://www.montgomerycountymd.gov/news/montgomery-county-public-libraries-temporarily-close-brigadier-general-charles-e-mcgee-library-renovations-beginning-friday-jan-8-1
        name: 'Brigadier General Charles E. McGee Library (Silver Spring)',
        address: '900 Wayne Avenue, Silver Spring, MD 20910',
        hours: 'Until January 8, 2027: Mon–Thu 10 AM – 8 PM · Fri–Sun 10 AM – 6 PM. Then closed for renovations until late 2027 or early 2028.',
        accessibility: 'Audio loop for hearing aids with a telecoil',
      },
      {
        name: 'Rockville Memorial Library',
        address: '21 Maryland Avenue, Rockville, MD 20850',
        hours: 'Mon–Thu 10 AM – 8 PM · Fri–Sun 10 AM – 6 PM',
        accessibility: 'Audio loop for hearing aids with a telecoil in Meeting Rooms 1 and 2 and the Children’s Programming Room',
      },
      {
        name: 'Germantown Library',
        address: '19840 Century Boulevard, Germantown, MD 20874',
        hours: 'Mon–Thu 10 AM – 8 PM · Fri–Sun 10 AM – 6 PM',
        accessibility: 'To ask what is available, call the branch at 240-777-0110',
      },
    ],
    faqs: [
      {
        question: 'Which libraries are open on Sunday?',
        answer: 'These branches are open Sundays from 10 AM to 6 PM: Connie Morella (Bethesda), Gaithersburg, Germantown, Long Branch, Olney, Rockville Memorial, Wheaton, and White Oak. The Brigadier General Charles E. McGee Library (Silver Spring) is also open Sundays until it closes for renovations on January 8, 2027.',
      },
      {
        question: 'Are there late fees for overdue library books?',
        answer: 'MCPL does not charge daily late fines for standard overdue materials, removing financial barriers for families and students.',
      },
      {
        question: 'Can I get a library card without visiting a branch?',
        answer: 'Yes. Montgomery County residents can sign up online for a digital card to immediately borrow ebooks, audiobooks, and research databases.',
      },
    ],
    accessibilityNote: 'All public computers have a screen reader and magnifier, and most branches have a height-adjustable assistive technology workstation. To ask for an accommodation, contact your branch or call 240-777-0002.',
    languagesNote: 'Materials available in Spanish, Chinese, French, Korean, Vietnamese, Amharic, Russian, and more.',
    featuredServiceIds: ['library-card', 'recreation-parks'],
    mc311Topic: 'Library Branch or Card Help',
    responseNote: 'Branch staff respond to general inquiries during open hours.',
    relatedIds: ['rec', 'cupf', 'tebs'],
  },
  {
    id: 'dps',
    name: 'Permitting Services',
    abbreviation: 'DPS',
    mission: 'Building permits, zoning verification, inspections, fire code reviews, and safety standards.',
    phone: '240-777-0311',
    tty: '301-251-4850',
    email: 'dps.info@montgomerycountymd.gov',
    address: '2425 Reedie Drive, 7th Floor, Wheaton, MD 20902',
    hours: 'Mon–Fri, 7:30 AM – 4:00 PM',
    servicesCount: 24,
    category: 'Business & Consumer',
    overview:
      'The Department of Permitting Services (DPS) ensures homes, commercial buildings, solar installations, decks, and public gathering spaces meet safety, structural, zoning, and accessibility standards across Montgomery County.',
    divisions: [
      {
        name: 'Building Construction',
        description: 'Residential and commercial building, electrical, mechanical, plumbing, and solar panel permits and field inspections.',
        contact: '240-777-0311',
      },
      {
        name: 'Zoning and Site Plan Enforcement',
        description: 'Use-and-occupancy certificates, setback verification, signage permits, and home-based business compliance.',
      },
      {
        name: 'Fire Prevention and Code Compliance',
        description: 'Fire alarm, sprinkler, and life-safety reviews for commercial properties and assembly spaces.',
      },
      {
        name: 'Land Development',
        description: 'Stormwater management, sediment control, and driveway/right-of-way permits.',
      },
    ],
    programs: [
      {
        title: 'Fast-Track Residential Permits',
        description: 'Accelerated digital approval for common homeowner projects like decks, fences, sheds, and rooftop solar.',
        eligibility: 'Eligible residential scope',
        actionLabel: 'Ask about Fast-Track review',
        mc311Topic: 'Building Permit or Inspection Inquiry',
      },
      {
        title: 'Design for Life Accessibility Tax Credit',
        description: 'Permitting support for home modifications that add no-step entrances, wider doorways, and accessible baths.',
        eligibility: 'Montgomery County homeowners',
      },
    ],
    locations: [
      {
        name: 'DPS Customer Service Center (Wheaton)',
        address: '2425 Reedie Drive, 7th Floor, Wheaton, MD 20902',
        hours: 'Mon–Fri, 7:30 AM – 4:00 PM',
        accessibility: 'Steps from Wheaton Metro · Accessible service counters',
      },
    ],
    faqs: [
      {
        question: 'Do I need a permit to install residential solar panels or replace a deck?',
        answer: 'Yes. Both projects require permits to confirm structural safety and electrical code compliance. Many qualify for streamlined online review.',
      },
      {
        question: 'Can I submit plans and schedule inspections entirely online?',
        answer: 'Yes. DPS uses digital plan submission, automated status updates, and online inspection scheduling to reduce in-person trips.',
      },
    ],
    accessibilityNote: 'Appointment assistance and accessible review counters are available on the 7th floor of the Wheaton office building.',
    languagesNote: 'Guidance documents and MC311 permit inquiries available in 150+ languages.',
    featuredServiceIds: ['building-permits', 'business-license'],
    mc311Topic: 'Building Permit or Inspection Inquiry',
    responseNote: 'Call 311 before visiting to confirm required drawings and project checklists.',
    relatedIds: ['dep', 'dhca', 'fire'],
  },
  {
    id: 'dep',
    name: 'Environmental Protection',
    abbreviation: 'DEP',
    mission: 'Recycling, trash collection, clean energy programs, tree canopy, and watershed care.',
    phone: '240-777-0311',
    tty: '301-251-4850',
    email: 'mygreenmontgomery@montgomerycountymd.gov',
    address: '2425 Reedie Drive, 4th Floor, Wheaton, MD 20902',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 17,
    category: 'Environment & Property',
    heroImage: COUNTY_IMAGES.parkGreenway,
    heroImageAlt: 'Wide paved accessible greenway trail winding through healthy mature oak and maple trees in Montgomery County.',
    overview:
      'The Department of Environmental Protection leads Montgomery County’s sustainability mission—managing curbside recycling and waste diversion, protecting local creeks and streams, supporting clean energy adoption, and growing neighborhood tree canopy.',
    divisions: [
      {
        name: 'Recycling and Resource Management',
        description: 'Curbside recycling, yard trim, scrap metal appointments, and operation of the Shady Grove Transfer Station.',
        contact: '240-777-0311',
      },
      {
        name: 'Watershed Restoration & Outreach',
        description: 'Stream monitoring, stormwater grants, RainScapes rebates, and local water quality protection.',
      },
      {
        name: 'Energy, Climate and Compliance',
        description: 'Building electrification, residential solar outreach, air/noise regulation, and county climate action goals.',
      },
    ],
    programs: [
      {
        title: 'Tree Montgomery',
        description: 'Plants free native shade trees on private yards, HOAs, and community properties to cool neighborhoods.',
        eligibility: 'Montgomery County property owners',
        actionLabel: 'Request tree canopy info',
        mc311Topic: 'General County Question',
      },
      {
        title: 'RainScapes Rewards Rebates',
        description: 'Cash rebates for installing rain gardens, conservation landscaping, and rain barrels.',
        eligibility: 'Residential & commercial properties',
      },
      {
        title: 'Food Scraps & Composting Drop-Off',
        description: 'Weekly residential food scraps recycling at county transfer and farmers market hubs.',
        eligibility: 'Free for residents',
      },
    ],
    locations: [
      {
        name: 'DEP Headquarters',
        address: '2425 Reedie Drive, 4th Floor, Wheaton, MD 20902',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Accessible Metro-adjacent building',
      },
      {
        name: 'Shady Grove Processing Facility & Transfer Station',
        address: '16101 Frederick Road, Derwood, MD 20855',
        hours: 'Mon–Sat, 7:00 AM – 5:00 PM · Sun 9:00 AM – 5:00 PM',
        accessibility: 'Drive-through drop-off bays · Staff assistance available',
      },
    ],
    faqs: [
      {
        question: 'Should I put recyclables inside plastic trash bags?',
        answer: 'No. Always place clean bottles, cans, paper, and flattened cardboard loose inside your blue recycling cart or bin.',
      },
      {
        question: 'How do I safely dispose of old paint, batteries, or electronics?',
        answer: 'Bring household hazardous waste and electronics to the Shady Grove Transfer Station during posted drop-off hours at no charge for residents.',
      },
    ],
    accessibilityNote: 'Residents unable to roll heavy trash or recycling carts to the curb due to disability or mobility limitations may apply for Backyard Collection Assistance via MC311.',
    languagesNote: 'Recycling guides and My Green Montgomery resources are offered in multiple languages.',
    featuredServiceIds: ['trash-recycling'],
    mc311Topic: 'Missed Trash or Recycling Pickup',
    responseNote: 'Missed collection reports filed after 7:00 PM on pickup day are scheduled for next-day follow-up.',
    relatedIds: ['dot', 'dgs', 'dps'],
  },
  {
    id: 'rec',
    name: 'Montgomery County Recreation',
    abbreviation: 'MCR',
    mission: 'Community centers, aquatic facilities, senior centers, youth camps, and adaptive programs.',
    phone: '240-777-6840',
    tty: '301-251-4850',
    email: 'rec.info@montgomerycountymd.gov',
    address: '2425 Reedie Drive, 10th Floor, Wheaton, MD 20902',
    hours: 'Mon–Fri, 8:30 AM – 4:30 PM (phone registration)',
    servicesCount: 22,
    category: 'Parks & Libraries',
    heroImage: COUNTY_IMAGES.parkGreenway,
    heroImageAlt: 'Sunlit community greenway trail welcoming walkers and cyclists in Montgomery County.',
    overview:
      'Montgomery County Recreation promotes active, healthy, connected living through neighborhood community centers, year-round indoor aquatic centers, senior centers, youth sports, and inclusive therapeutic recreation programs.',
    divisions: [
      {
        name: 'Community & Senior Centers',
        description: 'Fitness rooms, gymnasiums, teen lounges, weekday lunches, and active adult wellness clubs.',
        contact: '240-777-6840',
      },
      {
        name: 'Aquatics',
        description: 'Swim lessons, water aerobics, lap swimming, and accessible zero-depth entry indoor and outdoor pools.',
        contact: '240-777-6860',
      },
      {
        name: 'Therapeutic & Adaptive Recreation',
        description: 'Inclusion specialists, sensory-friendly events, adaptive sports, and companion support.',
      },
    ],
    programs: [
      {
        title: 'RecAssist Financial Aid',
        description: 'Subsidizes program and class fees so every family and older adult can participate regardless of income.',
        eligibility: 'Income-eligible Montgomery County households',
        actionLabel: 'Request RecAssist info',
        mc311Topic: 'Recreation Registration or Accommodation',
      },
      {
        title: 'Free County Recreation Center Passes',
        description: 'Montgomery County residents can claim a free pass granting access to fitness rooms and drop-in gyms.',
        eligibility: 'Montgomery County residents',
      },
    ],
    locations: [
      {
        name: 'Recreation Administrative Office',
        address: '2425 Reedie Drive, 10th Floor, Wheaton, MD 20902',
        hours: 'Mon–Fri, 8:30 AM – 4:30 PM',
        accessibility: 'Accessible Metro-adjacent building',
      },
      {
        name: 'Kennedy Shriver Aquatic Center',
        address: '5900 Executive Boulevard, North Bethesda, MD 20852',
        hours: 'Daily · Schedules vary by session',
        accessibility: 'Pool lifts · Accessible locker rooms · Family changing suites',
      },
    ],
    faqs: [
      {
        question: 'How do I request a disability accommodation for a class or summer camp?',
        answer: 'Select the accommodation option during registration or contact Recreation’s inclusion team at least 2 weeks before the program start date.',
      },
      {
        question: 'Are recreation passes free for county residents?',
        answer: 'Yes. Standard annual community center fitness passes are free for residents with proof of Montgomery County address.',
      },
    ],
    accessibilityNote: 'Every aquatic facility provides pool lifts and accessible locker rooms; inclusion staff support youth and adult adaptive programs.',
    languagesNote: 'Program guides and registration support available in multiple languages via MC311.',
    featuredServiceIds: ['recreation-parks', 'library-card'],
    mc311Topic: 'Recreation Registration or Accommodation',
    responseNote: 'Inclusion accommodation reviews are confirmed within 3–5 business days.',
    relatedIds: ['mcpl', 'cupf', 'dhhs'],
  },
  {
    id: 'finance',
    name: 'Department of Finance',
    abbreviation: 'FIN',
    mission: 'Property tax billing, tax credit administration, treasury, and county financial stewardship.',
    phone: '240-777-8860',
    tty: '301-251-4850',
    email: 'finance.director@montgomerycountymd.gov',
    address: '101 Monroe Street, 15th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 14,
    category: 'Business & Consumer',
    overview:
      'The Department of Finance manages Montgomery County’s tax billing, tax credit programs, treasury investments, debt management, risk management, and transparent public financial reporting.',
    divisions: [
      {
        name: 'Division of Treasury (Tax Billing)',
        description: 'Processes real and personal property taxes, semiannual installments, escrow payments, and tax credit inquiries.',
        contact: '240-777-0311',
      },
      {
        name: 'Division of Fiscal Management',
        description: 'Oversees county banking, revenue forecasting, bond ratings, and annual financial statements.',
      },
      {
        name: 'Division of Risk Management',
        description: 'Handles county insurance, workplace safety programs, and resident property/injury claim reviews.',
      },
    ],
    programs: [
      {
        title: 'Homeowners’ & Senior Tax Credits',
        description: 'Targeted property tax relief for income-eligible homeowners, older adults, and surviving spouses.',
        eligibility: 'Requires annual or qualifying Maryland SDAT application',
        actionLabel: 'Ask about tax credits',
        mc311Topic: 'Property Tax Billing & Credits',
      },
      {
        title: 'No-Fee eCheck Payments',
        description: 'Pay property taxes online securely directly from your checking or savings account with zero service fee.',
        eligibility: 'All property tax account holders',
      },
    ],
    locations: [
      {
        name: 'Department of Finance — Executive Office Building',
        address: '101 Monroe Street, 15th Floor, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Step-free lobby · Elevator access · Accessible service window',
      },
    ],
    faqs: [
      {
        question: 'When are Montgomery County property taxes due?',
        answer: 'Owner-occupied residential properties pay semiannually, typically due September 30 and December 31. Check your printed or online bill for exact dates.',
      },
      {
        question: 'Is there a fee to pay my tax bill online?',
        answer: 'eCheck payments have no processing fee. Third-party debit and credit card processors may charge a convenience fee disclosed before you submit.',
      },
    ],
    accessibilityNote: 'Large-print tax statements and billing assistance by phone or TTY (301-251-4850) are available upon request.',
    languagesNote: 'Tax credit flyers and live billing help available in 150+ languages via MC311.',
    featuredServiceIds: ['property-tax'],
    mc311Topic: 'Property Tax Billing & Credits',
    responseNote: 'Billing inquiries are typically answered within 2 business days.',
    relatedIds: ['dgs', 'dps', 'dhca'],
  },
  {
    id: 'dhca',
    name: 'Housing and Community Affairs',
    abbreviation: 'DHCA',
    mission: 'Affordable housing (MPDU), tenant-landlord mediation, and neighborhood code compliance.',
    phone: '240-777-3600',
    tty: '301-251-4850',
    email: 'dhca@montgomerycountymd.gov',
    address: '1401 Rockville Pike, 4th Floor, Rockville, MD 20852',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 16,
    category: 'Health & Social',
    overview:
      'DHCA preserves and expands affordable housing, administers the nationally recognized Moderately Priced Dwelling Unit (MPDU) program, protects tenant and landlord rights, and enforces residential property maintenance codes.',
    divisions: [
      {
        name: 'Office of Landlord-Tenant Affairs',
        description: 'Provides free guidance on leases, security deposits, rent increases, and neutral dispute mediation.',
        contact: '240-777-0311',
      },
      {
        name: 'Affordable Housing & MPDU',
        description: 'Administers homeownership and rental lotteries for income-qualifying county workers and families.',
      },
      {
        name: 'Housing Code Enforcement',
        description: 'Inspects rental units and neighborhoods for heating, safety, mold, pest, and structural compliance.',
      },
    ],
    programs: [
      {
        title: 'Moderately Priced Dwelling Units (MPDU)',
        description: 'Long-term affordable homes and apartments offered to eligible first-time buyers and renters.',
        eligibility: 'Income limits vary by household size',
        actionLabel: 'Ask about MPDU eligibility',
        mc311Topic: 'Tenant Rights or Code Inspection',
      },
      {
        title: 'Common Ownership Communities Commission',
        description: 'Education and dispute-resolution support for HOA, condo, and co-op residents.',
        eligibility: 'Montgomery County communities',
      },
    ],
    locations: [
      {
        name: 'DHCA Main Office',
        address: '1401 Rockville Pike, 4th Floor, Rockville, MD 20852',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Accessible entrance · Elevator access · Metro accessible',
      },
    ],
    faqs: [
      {
        question: 'My apartment lacks heat or has a serious safety issue. What should I do?',
        answer: 'Notify your landlord in writing, and immediately request a Housing Code Enforcement inspection by dialing 311 or submitting an MC311 request.',
      },
      {
        question: 'How do I verify if my rental property holds a county license?',
        answer: 'Call 311 or submit a Tenant Rights inquiry with the street address and DHCA staff can confirm active rental licensing.',
      },
    ],
    accessibilityNote: 'Tenants with disabilities may request guidance on reasonable accommodation and modification rights under fair housing laws.',
    languagesNote: 'Tenant handbooks are published in English, Spanish, French, Chinese, Amharic, and Korean.',
    featuredServiceIds: ['housing-tenant', 'health-assistance'],
    mc311Topic: 'Tenant Rights or Code Inspection',
    responseNote: 'Emergency no-heat and life-safety housing complaints receive urgent inspection scheduling.',
    relatedIds: ['dhhs', 'dps', 'ocp'],
  },
  {
    id: 'police',
    name: 'Department of Police',
    abbreviation: 'MCPD',
    mission: 'Community policing, neighborhood safety updates, non-emergency reporting, and school crossing.',
    phone: '301-279-8000',
    tty: '301-251-4850',
    email: 'mcpd@montgomerycountymd.gov',
    address: '100 Edison Park Drive, Gaithersburg, MD 20878',
    hours: '24/7 (Call 911 for emergencies)',
    servicesCount: 12,
    category: 'Safety & Justice',
    overview:
      'The Montgomery County Department of Police serves more than 1 million residents through six district stations, neighborhood community engagement officers, traffic safety patrols, school crossing guards, and victim assistance services.',
    divisions: [
      {
        name: 'Six District Patrol Stations',
        description: 'Rockville, Bethesda, Silver Spring, Wheaton, Germantown, and Gaithersburg stations providing 24/7 neighborhood response.',
        contact: '301-279-8000',
      },
      {
        name: 'Community Engagement Division',
        description: 'Neighborhood watch, faith-based liaisons, youth safety programs, and multilingual outreach.',
      },
      {
        name: 'Traffic Division & Crossing Guards',
        description: 'School zone safety, crash investigation, and speed/red-light safety camera coordination.',
      },
    ],
    programs: [
      {
        title: 'Autism & IDD Safety Registry',
        description: 'Voluntary database giving first responders helpful communication cues during emergencies.',
        eligibility: 'County residents and caregivers',
        actionLabel: 'Ask about safety outreach',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Online Non-Emergency Reporting',
        description: 'File reports for minor theft, vandalism, or lost property without waiting for a patrol car.',
        eligibility: 'Non-emergency incidents with no suspect on scene',
      },
    ],
    locations: [
      {
        name: 'Public Safety Headquarters',
        address: '100 Edison Park Drive, Gaithersburg, MD 20878',
        hours: 'Lobby Mon–Fri, 8:00 AM – 4:00 PM · Dispatch 24/7',
        accessibility: 'Step-free entrance · TTY/Relay supported 24/7',
      },
    ],
    faqs: [
      {
        question: 'When should I call 911 versus 301-279-8000?',
        answer: 'Call 911 for any emergency involving immediate danger, injury, or crime in progress. Use 301-279-8000 for non-emergency police reports and follow-ups.',
      },
      {
        question: 'Can I request a language interpreter when speaking with an officer?',
        answer: 'Yes. Officers and 911 dispatchers have 24/7 access to telephonic and video interpretation across 150+ languages, including ASL.',
      },
    ],
    accessibilityNote: 'Text-to-911 and TTY relay services are supported across Montgomery County emergency communications.',
    languagesNote: '24/7 emergency and non-emergency language line access.',
    mc311Topic: 'General County Question',
    responseNote: 'Emergency calls dispatch immediately; non-emergency calls are triaged by priority.',
    relatedIds: ['fire', 'oemhs', 'mcasac'],
  },
  {
    id: 'fire',
    name: 'Fire and Rescue Service',
    abbreviation: 'MCFRS',
    mission: 'Fire suppression, EMS, home smoke alarm checks, and community emergency preparedness.',
    phone: '240-777-2400',
    tty: '301-251-4850',
    email: 'mcfrs@montgomerycountymd.gov',
    address: '100 Edison Park Drive, Gaithersburg, MD 20878',
    hours: '24/7 (Call 911 for emergencies)',
    servicesCount: 9,
    category: 'Safety & Justice',
    overview:
      'Montgomery County Fire and Rescue Service delivers career and volunteer fire suppression, emergency medical services, technical rescue, hazardous materials response, and year-round fire prevention education.',
    divisions: [
      {
        name: 'Emergency Operations',
        description: '37 fire and rescue stations staffed 24/7 with paramedics, EMTs, and firefighters.',
        contact: '911 (emergency)',
      },
      {
        name: 'Community Risk Reduction',
        description: 'Free home smoke alarm inspections, carbon monoxide checks, and senior fall-prevention outreach.',
        contact: '240-777-2400',
      },
      {
        name: 'Code Enforcement & Investigations',
        description: 'Fire safety inspections for commercial buildings, multifamily homes, and public assemblies.',
      },
    ],
    programs: [
      {
        title: 'Safe Home Smoke Alarm Checks',
        description: 'Firefighters visit homes by appointment to check smoke alarms and install free 10-year sealed alarms for qualifying households.',
        eligibility: 'Free for Montgomery County residents',
        actionLabel: 'Request smoke alarm visit',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Car Seat Safety Checks',
        description: 'Certified technicians help parents properly install infant and child safety seats.',
        eligibility: 'By appointment',
      },
    ],
    locations: [
      {
        name: 'MCFRS Headquarters',
        address: '100 Edison Park Drive, Gaithersburg, MD 20878',
        hours: 'Mon–Fri, 8:00 AM – 4:30 PM (Stations open 24/7)',
        accessibility: 'Accessible public lobby and training rooms',
      },
    ],
    faqs: [
      {
        question: 'Are specialized smoke alarms available for residents who are deaf or hard of hearing?',
        answer: 'Yes. Strobe and bed-shaker alerting devices are available through Safe Home outreach programs—ask when scheduling your visit.',
      },
    ],
    accessibilityNote: 'Accessible emergency alerts, bed-shaker smoke alarms, and Text-to-911 support residents with hearing disabilities.',
    languagesNote: 'Fire prevention guides published in English, Spanish, and other major county languages.',
    mc311Topic: 'General County Question',
    responseNote: 'Emergency fire and EMS respond 24/7 via 911.',
    relatedIds: ['police', 'oemhs', 'dps'],
  },
  {
    id: 'elections',
    name: 'Board of Elections',
    abbreviation: 'BOE',
    mission: 'Voter registration, mail-in ballots, accessible polling places, and election results.',
    phone: '240-777-8500',
    tty: '301-251-4850',
    email: 'elections@montgomerycountymd.gov',
    address: '18753 N. Frederick Avenue, Suite 210, Gaithersburg, MD 20879',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 8,
    category: 'Government',
    heroImage: COUNTY_IMAGES.councilTownhall,
    heroImageAlt: 'Accessible civic meeting hall with wheelchair seating and clear sightlines.',
    overview:
      'The Montgomery County Board of Elections administers fair, secure, and accessible local, state, and federal elections—supporting voter registration, early voting centers, mail-in ballot drop boxes, and certified results.',
    divisions: [
      {
        name: 'Voter Registration & Mail-In Voting',
        description: 'New registrations, address updates, permanent mail-in ballot enrollment, and ballot tracking.',
        contact: '240-777-8500',
      },
      {
        name: 'Polling Place Operations & Accessibility',
        description: 'ADA compliance audits, ballot-marking devices, curbside voting assistance, and election worker training.',
      },
    ],
    programs: [
      {
        title: 'Accessible Ballot-Marking Devices',
        description: 'Every Early Voting center and Election Day polling place provides audio, large-print, and sip-and-puff compatible voting machines.',
        eligibility: 'Available to all voters',
      },
      {
        title: 'Serve as an Election Worker',
        description: 'Paid bilingual and community election judges needed for each election cycle.',
        eligibility: 'Registered Maryland voters age 16+',
      },
    ],
    locations: [
      {
        name: 'Board of Elections Main Office',
        address: '18753 N. Frederick Avenue, Suite 210, Gaithersburg, MD 20879',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Accessible entrance · Elevator access · Ballot drop box outside',
      },
    ],
    faqs: [
      {
        question: 'Can I vote by mail in every election?',
        answer: 'Yes. Any registered Montgomery County voter may request a mail-in ballot or join the permanent mail-in ballot list.',
      },
      {
        question: 'What help is available at polling places if I have a disability?',
        answer: 'Every site is audited for step-free entry and accessible voting booths, and bilingual or bipartisan election judges can assist on request.',
      },
    ],
    accessibilityNote: 'Accessible drop boxes, ballot-marking devices, audio instructions, and ASL video support are available during voting periods.',
    languagesNote: 'Election materials are provided in English and Spanish with multilingual interpreters at key sites.',
    mc311Topic: 'General County Question',
    responseNote: 'During election windows, phone lines offer extended evening and weekend hours.',
    relatedIds: ['ohr', 'dgs', 'tebs'],
  },
  {
    id: 'ohr',
    name: 'Office of Human Resources',
    abbreviation: 'OHR',
    mission: 'County recruitment, inclusive hiring accommodations, benefits, and workforce training.',
    phone: '240-777-5000',
    tty: '301-251-4850',
    email: 'ohr@montgomerycountymd.gov',
    address: '101 Monroe Street, 7th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 7,
    category: 'Government',
    overview:
      'OHR recruits and supports Montgomery County’s diverse public-service workforce across more than 30 departments—managing job postings, benefits, employee wellness, leadership development, and workplace accessibility.',
    divisions: [
      {
        name: 'Talent Acquisition & Recruitment',
        description: 'Open civil-service positions, seasonal jobs, fellowships, and veteran hiring outreach.',
        contact: '240-777-5000',
      },
      {
        name: 'Occupational Medical & Benefits',
        description: 'Health insurance, retirement plans, leave programs, and employee assistance counseling.',
      },
    ],
    programs: [
      {
        title: 'Inclusive Hiring Accommodations',
        description: 'Provides interview interpreters, adjusted formats, and testing accommodations for applicants with disabilities.',
        eligibility: 'All job applicants',
        actionLabel: 'Request hiring accommodation',
        mc311Topic: 'Employment & Application Help',
      },
    ],
    locations: [
      {
        name: 'OHR Offices — Executive Office Building',
        address: '101 Monroe Street, 7th Floor, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Step-free building entrance · Accessible interview rooms',
      },
    ],
    faqs: [
      {
        question: 'Can I request extra time or an ASL interpreter for a job interview?',
        answer: 'Yes. Note your accommodation request when invited to interview or contact OHR directly prior to your scheduled session.',
      },
    ],
    accessibilityNote: 'Accessible application support is available by phone, TTY (301-251-4850), or email.',
    languagesNote: 'Multilingual job help is supported through MC311.',
    featuredServiceIds: ['county-jobs'],
    mc311Topic: 'Employment & Application Help',
    responseNote: 'Recruitment questions are answered within 2 business days.',
    relatedIds: ['elections', 'tebs', 'dgs'],
  },
  {
    id: 'abs',
    name: 'Alcohol Beverage Services',
    abbreviation: 'ABS',
    mission: 'County-run wholesale alcohol distribution, retail stores, licensing, and responsible-service education.',
    phone: '240-777-1900',
    tty: '301-251-4850',
    email: 'abs.info@montgomerycountymd.gov',
    address: '201 Edison Park Drive, Gaithersburg, MD 20878',
    hours: 'Mon–Fri, 8:00 AM – 5:00 PM (Store hours vary)',
    servicesCount: 11,
    category: 'Business & Consumer',
    overview:
      'Alcohol Beverage Services (ABS) oversees wholesale distribution for restaurants and stores, operates Montgomery County retail stores, enforces liquor licensing laws, and directs net revenue into county public services.',
    divisions: [
      {
        name: 'Retail Operations',
        description: 'Operates county-owned wine, beer, and spirits stores including accessible curbside pickup and special lotteries.',
        contact: '240-777-1900',
      },
      {
        name: 'Licensure, Regulation & Education',
        description: 'Issues alcohol licenses, conducts compliance checks, and delivers responsible-service training.',
      },
      {
        name: 'Wholesale Distribution & Warehouse',
        description: 'Supplies licensed hospitality businesses and retailers across Montgomery County.',
      },
    ],
    programs: [
      {
        title: 'Online Inventory & Store Locator',
        description: 'Check product availability and accessible store hours across Montgomery County before you visit.',
        eligibility: 'Adults age 21+',
      },
      {
        title: 'Hospitality Licensee Support',
        description: 'Streamlined ordering, seasonal menu support, and compliance training for local restaurants.',
        eligibility: 'Licensed county establishments',
        actionLabel: 'Contact ABS licensing',
        mc311Topic: 'Small Business Support & Licensing',
      },
    ],
    locations: [
      {
        name: 'ABS Administration & Warehouse',
        address: '201 Edison Park Drive, Gaithersburg, MD 20878',
        hours: 'Mon–Fri, 8:00 AM – 5:00 PM',
        accessibility: 'Accessible entrance and visitor parking',
      },
    ],
    faqs: [
      {
        question: 'Where do ABS profits go?',
        answer: 'Net revenues generated by ABS are transferred directly to Montgomery County’s General Fund to support public services such as schools, libraries, and transit.',
      },
      {
        question: 'Are county retail stores wheelchair accessible?',
        answer: 'Yes. All ABS retail locations maintain accessible entrances, aisles, and checkout counters, with staff available to assist carrying purchases to your vehicle.',
      },
    ],
    accessibilityNote: 'Staff assistance with high shelves and carry-out help are available at every ABS retail store.',
    languagesNote: 'Licensee education and customer support available in multiple languages via MC311.',
    featuredServiceIds: ['business-license'],
    mc311Topic: 'Small Business Support & Licensing',
    responseNote: 'Licensing and wholesale inquiries receive a response within 2 business days.',
    relatedIds: ['dps', 'ocp', 'finance'],
  },
  {
    id: 'ocp',
    name: 'Office of Consumer Protection',
    abbreviation: 'OCP',
    mission: 'Enforces consumer protection laws, resolves marketplace disputes, and educates residents against scams.',
    phone: '240-777-3636',
    tty: '301-251-4850',
    email: 'consumerprotection@montgomerycountymd.gov',
    address: '100 Maryland Avenue, Suite 3600, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 4:00 PM',
    servicesCount: 10,
    category: 'Business & Consumer',
    overview:
      'The Office of Consumer Protection investigates unfair or deceptive business practices, mediates complaints between residents and merchants, licenses home-improvement and auto-repair businesses, and warns communities about emerging scams.',
    divisions: [
      {
        name: 'Investigations & Dispute Mediation',
        description: 'Reviews complaints involving home contractors, auto repairs, retail billing, subscriptions, and online scams.',
        contact: '240-777-3636',
      },
      {
        name: 'Merchant Education & Licensing',
        description: 'Registers local auto-repair shops, secondhand dealers, and tow companies while advising businesses on compliance.',
      },
    ],
    programs: [
      {
        title: 'File a Consumer Complaint',
        description: 'Neutral investigators review documentation and contact merchants to resolve billing or contract disputes.',
        eligibility: 'Transactions involving Montgomery County residents or businesses',
        actionLabel: 'Start consumer complaint',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Senior Scam Prevention Workshops',
        description: 'Community talks teaching residents how to spot phone, text, and Medicare fraud.',
        eligibility: 'Free for senior centers, libraries, and HOAs',
      },
    ],
    locations: [
      {
        name: 'OCP Office — Council Office Building',
        address: '100 Maryland Avenue, Suite 3600, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 4:00 PM (walk-in hours by appointment)',
        accessibility: 'Step-free entrance · Accessible meeting rooms',
      },
    ],
    faqs: [
      {
        question: 'Is there a fee to file a complaint with Consumer Protection?',
        answer: 'No. OCP investigation and dispute mediation services are completely free to consumers.',
      },
      {
        question: 'Can I check a contractor’s complaint history before hiring them?',
        answer: 'Yes. Contact OCP at 240-777-3636 before signing a home-improvement contract to review any public enforcement actions.',
      },
    ],
    accessibilityNote: 'Staff can transcribe complaint forms over the phone or via TTY (301-251-4850) for residents who prefer verbal intake.',
    languagesNote: 'Complaint forms and scam alerts offered in English, Spanish, French, Chinese, and more.',
    mc311Topic: 'General County Question',
    responseNote: 'Written complaints are acknowledged within 3 business days.',
    relatedIds: ['dhca', 'dps', 'abs'],
  },
  {
    id: 'oemhs',
    name: 'Emergency Management and Homeland Security',
    abbreviation: 'OEMHS',
    mission: 'Coordinates emergency alerts, severe weather preparedness, mitigation, and disaster recovery.',
    phone: '240-777-2300',
    tty: '301-251-4850',
    email: 'oemhs@montgomerycountymd.gov',
    address: '100 Edison Park Drive, Suite 1S31, Gaithersburg, MD 20878',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM (24/7 activation during emergencies)',
    servicesCount: 8,
    category: 'Safety & Justice',
    overview:
      'OEMHS prepares Montgomery County for severe weather, flooding, power outages, and major emergencies—managing Alert Montgomery notifications, coordinating the Emergency Operations Center, and helping families build practical preparedness plans.',
    divisions: [
      {
        name: 'Planning & Preparedness',
        description: 'Countywide emergency response plans, evacuation routes, and neighborhood resilience training.',
        contact: '240-777-2300',
      },
      {
        name: 'Public Alerts & Recovery',
        description: 'Operates Alert Montgomery text/email/voice warnings and coordinates post-storm relief centers.',
      },
    ],
    programs: [
      {
        title: 'Alert Montgomery Notifications',
        description: 'Free customizable text, email, and voice alerts for severe weather, road closures, and emergencies.',
        eligibility: 'Open to anyone who lives, works, or visits Montgomery County',
        actionLabel: 'Ask about emergency alerts',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Access & Functional Needs Preparedness',
        description: 'Guidance for power-dependent medical equipment users, caregivers, and residents who need accessible evacuation planning.',
        eligibility: 'Free checklists and neighborhood outreach',
      },
    ],
    locations: [
      {
        name: 'Emergency Operations Center',
        address: '100 Edison Park Drive, Suite 1S31, Gaithersburg, MD 20878',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Accessible public safety facility',
      },
    ],
    faqs: [
      {
        question: 'How do I receive emergency alerts if I am deaf or hard of hearing?',
        answer: 'Alert Montgomery delivers instant text messages and emails, and county emergency briefings include ASL interpretation and live captioning.',
      },
    ],
    accessibilityNote: 'Preparedness guides are written in plain language and available in large print and accessible digital formats.',
    languagesNote: 'Emergency alerts and storm advisories are translated into major county languages.',
    mc311Topic: 'General County Question',
    responseNote: 'During active storms or emergencies, real-time updates post continuously via Alert Montgomery.',
    relatedIds: ['fire', 'police', 'dhhs'],
  },
  {
    id: 'dgs',
    name: 'Department of General Services',
    abbreviation: 'DGS',
    mission: 'Manages county buildings, energy conservation, fleet services, facilities design, and central operations.',
    phone: '240-777-6197',
    tty: '301-251-4850',
    email: 'adacompliance@montgomerycountymd.gov',
    address: '101 Monroe Street, 9th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 11,
    category: 'Environment & Property',
    heroImage: COUNTY_IMAGES.heroCivic,
    heroImageAlt: 'Contemporary limestone and glass Montgomery County municipal building framed by accessible plaza walkways.',
    overview:
      'The Department of General Services designs, builds, maintains, and decarbonizes more than 400 county-owned buildings—libraries, recreation centers, fire stations, and offices—while housing the county’s ADA Title II Compliance Office.',
    divisions: [
      {
        name: 'ADA Title II Compliance Office',
        description: 'Ensures county buildings, sidewalks, public meetings, and programs meet federal accessibility standards.',
        contact: '240-777-6197',
      },
      {
        name: 'Building Design & Construction',
        description: 'Manages capital construction projects for libraries, clinics, fire stations, and energy-efficient facilities.',
      },
      {
        name: 'Facilities & Fleet Management',
        description: 'Maintains building HVAC, lighting, accessibility ramps, and transitions county vehicles to zero-emission EVs.',
      },
    ],
    programs: [
      {
        title: 'ADA Accommodation Requests',
        description: 'Request ASL interpreters, CART captioning, Braille, or facility accessibility fixes for county programs.',
        eligibility: 'Open to all residents and visitors',
        actionLabel: 'Request ADA accommodation',
        mc311Topic: 'ADA / ASL / Translation Accommodation',
      },
      {
        title: 'Clean Energy & Green Facilities',
        description: 'Solar arrays, heat pumps, and net-zero building retrofits lowering county energy costs and emissions.',
        eligibility: 'Countywide public infrastructure',
      },
    ],
    locations: [
      {
        name: 'DGS Headquarters & ADA Office',
        address: '101 Monroe Street, 9th Floor, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Step-free lobby · Elevator access · Accessible meeting rooms',
      },
    ],
    faqs: [
      {
        question: 'How far in advance should I request an ASL interpreter for a county meeting?',
        answer: 'Whenever possible, submit your request at least 5 business days before the meeting; the ADA office makes every effort to accommodate urgent requests.',
      },
    ],
    accessibilityNote: 'Direct contact for county facility accessibility barriers or accommodation complaints: 240-777-6197 or adacompliance@montgomerycountymd.gov.',
    languagesNote: 'Accommodation requests can be filed in any language through MC311.',
    mc311Topic: 'ADA / ASL / Translation Accommodation',
    responseNote: 'Accessibility barrier reports are logged and routed directly to the ADA Title II team.',
    relatedIds: ['dep', 'dot', 'cupf'],
  },
  {
    id: 'mcasac',
    name: 'Animal Services and Adoption Center',
    abbreviation: 'MCASAC',
    mission: 'Animal sheltering, adoptions, pet licensing, lost-and-found pets, and humane animal control.',
    phone: '240-773-5900',
    tty: '301-251-4850',
    email: 'mcasac@montgomerycountymd.gov',
    address: '7315 Muncaster Mill Road, Derwood, MD 20855',
    hours: 'Adoption hours vary · Animal Control 24/7 dispatch',
    servicesCount: 9,
    category: 'Safety & Justice',
    overview:
      'The Montgomery County Animal Services and Adoption Center cares for lost, injured, and homeless pets, reunites families with missing animals, issues county pet licenses, and responds to animal welfare calls across the county.',
    divisions: [
      {
        name: 'Pet Adoptions & Fostering',
        description: 'Matches dogs, cats, and small animals with loving homes and coordinates foster volunteers.',
        contact: '240-773-5900',
      },
      {
        name: 'Animal Control Field Services',
        description: 'Responds to injured animals, stray rescues, rabies concerns, and animal cruelty investigations.',
        contact: '301-279-8000 (dispatch)',
      },
      {
        name: 'Pet Licensing & Clinics',
        description: 'County pet licenses and periodic low-cost rabies vaccination clinics.',
      },
    ],
    programs: [
      {
        title: 'Low-Cost Rabies Vaccination Clinics',
        description: 'Seasonal community clinics providing affordable rabies shots and county pet licenses.',
        eligibility: 'Open to Montgomery County pet owners',
        actionLabel: 'Ask about pet licensing',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Lost & Found Pet Support',
        description: 'File a lost pet report and check incoming shelter animals updated daily.',
        eligibility: 'Free service',
      },
    ],
    locations: [
      {
        name: 'Animal Services and Adoption Center',
        address: '7315 Muncaster Mill Road, Derwood, MD 20855',
        hours: 'Mon, Tue, Thu, Fri 12 PM – 7 PM · Sat–Sun 12 PM – 5 PM · Closed Wed',
        accessibility: 'Step-free entrance · Accessible adoption rooms and parking',
      },
    ],
    faqs: [
      {
        question: 'What should I do if I find a stray or injured animal?',
        answer: 'Keep a safe distance and call non-emergency dispatch at 301-279-8000 so an Animal Services officer can safely assist.',
      },
    ],
    accessibilityNote: 'Wide hallways, benches, and accessible meet-and-greet rooms are available throughout the Derwood adoption center.',
    languagesNote: 'Adoption counseling and lost-pet assistance available in multiple languages via MC311.',
    mc311Topic: 'General County Question',
    responseNote: 'Animal emergencies dispatch 24/7 through 301-279-8000.',
    relatedIds: ['police', 'dhhs', 'dep'],
  },
  {
    id: 'tebs',
    name: 'Technology and Enterprise Business Solutions',
    abbreviation: 'TEBS',
    mission: 'County digital services, broadband equity, cybersecurity, MC311 technology, and open data.',
    phone: '240-777-2800',
    tty: '301-251-4850',
    email: 'tebs@montgomerycountymd.gov',
    address: '100 Maryland Avenue, 2nd Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 8,
    category: 'Government',
    overview:
      'TEBS powers the digital backbone of Montgomery County—expanding affordable high-speed broadband (ultraMontgomery), maintaining county websites and open data portals, safeguarding cybersecurity, and improving online resident accessibility.',
    divisions: [
      {
        name: 'Digital Equity & Broadband',
        description: 'Connects residents, seniors, and small businesses to affordable internet, Wi-Fi hubs, and devices.',
        contact: '240-777-2800',
      },
      {
        name: 'Digital Services & Web Accessibility',
        description: 'Modernizes county websites for mobile usability, plain language, and WCAG accessibility.',
      },
      {
        name: 'Cybersecurity & Open Data',
        description: 'Protects resident data privacy and publishes transparent county datasets for public use.',
      },
    ],
    programs: [
      {
        title: 'Digital Equity Computer Distributions',
        description: 'Partners with community groups and libraries to provide low-cost or free laptops and internet training.',
        eligibility: 'Qualifying Montgomery County households',
        actionLabel: 'Report website accessibility issue',
        mc311Topic: 'ADA / ASL / Translation Accommodation',
      },
    ],
    locations: [
      {
        name: 'TEBS Offices — Council Office Building',
        address: '100 Maryland Avenue, 2nd Floor, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Step-free entrance · Elevator access',
      },
    ],
    faqs: [
      {
        question: 'How do I report a broken link or accessibility problem on a county webpage?',
        answer: 'Select "Report website accessibility issue" on this page or dial 311 so the digital accessibility team can review and fix it.',
      },
    ],
    accessibilityNote: 'TEBS partners with the ADA Title II Compliance Office to test county digital portals with screen readers and keyboard navigation.',
    languagesNote: 'Web translation and digital equity workshops offered across top county languages.',
    mc311Topic: 'ADA / ASL / Translation Accommodation',
    responseNote: 'Accessibility feedback is reviewed within 2 business days.',
    relatedIds: ['mcpl', 'dgs', 'elections'],
  },
  {
    id: 'docr',
    name: 'Correction and Rehabilitation',
    abbreviation: 'DOCR',
    mission: 'Detention services, pretrial supervision, reentry education, and rehabilitation programs.',
    phone: '240-773-9700',
    tty: '301-251-4850',
    email: 'docr@montgomerycountymd.gov',
    address: '22880 Whelan Lane, Boyds, MD 20841',
    hours: 'Administrative Mon–Fri, 8:00 AM – 4:00 PM',
    servicesCount: 6,
    category: 'Safety & Justice',
    overview:
      'The Department of Correction and Rehabilitation protects public safety through humane detention facilities, pretrial assessment and community supervision, and evidence-based reentry education, job readiness, and recovery programming.',
    divisions: [
      {
        name: 'Detention Services',
        description: 'Manages county correctional facilities, healthcare services, and safe visitor check-in procedures.',
        contact: '240-773-9700',
      },
      {
        name: 'Pre-Release and Reentry Services',
        description: 'Vocational training, GED preparation, housing linkages, and family reconnection support.',
      },
      {
        name: 'Pretrial Services',
        description: 'Community supervision and court reminders helping individuals safely appear for scheduled hearings.',
      },
    ],
    programs: [
      {
        title: 'Reentry Job & Housing Support',
        description: 'Helps individuals returning to the community connect with local employers, ID assistance, and healthcare.',
        eligibility: 'Program participants and returning residents',
      },
    ],
    locations: [
      {
        name: 'Montgomery County Correctional Facility',
        address: '22880 Whelan Lane, Boyds, MD 20841',
        hours: 'Visitor schedules vary by unit',
        accessibility: 'Accessible visitor lobby and parking',
      },
    ],
    faqs: [
      {
        question: 'Where can families confirm visitor hours and approved items?',
        answer: 'Call 240-773-9700 before traveling to confirm current unit visitation times and identification requirements.',
      },
    ],
    accessibilityNote: 'Accessible visitation areas and ASL/relay communication accommodations are arranged upon advance notice.',
    languagesNote: 'Multilingual intake and visitor guidance supported through MC311.',
    mc311Topic: 'General County Question',
    responseNote: 'Administrative calls are answered Monday through Friday during business hours.',
    relatedIds: ['police', 'dhhs', 'ohr'],
  },
  {
    id: 'cupf',
    name: 'Community Use of Public Facilities',
    abbreviation: 'CUPF',
    mission: 'Reserving public school gyms, auditoriums, meeting rooms, and athletic fields for community use.',
    phone: '240-777-2725',
    tty: '301-251-4850',
    email: 'cupf@montgomerycountymd.gov',
    address: '255 Rockville Pike, Suite 201, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 6,
    category: 'Parks & Libraries',
    overview:
      'CUPF makes Montgomery County public schools, government meeting rooms, and athletic fields easy to reserve outside school hours for youth sports, civic associations, faith groups, arts rehearsals, and neighborhood events.',
    divisions: [
      {
        name: 'Facility Scheduling & Permits',
        description: 'Coordinates evening and weekend rentals of auditoriums, cafeterias, classrooms, and gyms.',
        contact: '240-777-2725',
      },
      {
        name: 'Athletic Fields & Insurance',
        description: 'Seasonal field permits, lighting schedules, and user group liability guidelines.',
      },
    ],
    programs: [
      {
        title: 'Online Community Facility Booking',
        description: 'Search public rooms by neighborhood, seating capacity, and accessible entrance before submitting a request.',
        eligibility: 'Civic groups, nonprofits, sports leagues, and residents',
        actionLabel: 'Ask about room reservations',
        mc311Topic: 'General County Question',
      },
    ],
    locations: [
      {
        name: 'CUPF Scheduling Office',
        address: '255 Rockville Pike, Suite 201, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Step-free entrance · Near Rockville Metro',
      },
    ],
    faqs: [
      {
        question: 'Can small nonprofit or neighborhood groups reserve a meeting room for free?',
        answer: 'Many civic and nonprofit community meetings qualify for reduced or waived room rental fees depending on the building and hours.',
      },
    ],
    accessibilityNote: 'Accessibility attributes—such as elevators, ramps, and stage lifts—are listed for reservable school and county spaces.',
    languagesNote: 'Scheduling assistance available in multiple languages via MC311.',
    featuredServiceIds: ['recreation-parks'],
    mc311Topic: 'General County Question',
    responseNote: 'Booking requests are reviewed in order of receipt, typically within 3–5 business days.',
    relatedIds: ['rec', 'mcpl', 'dgs'],
  },
  {
    id: 'procurement',
    name: 'Office of Procurement',
    abbreviation: 'PRO',
    mission: 'County bids, solicitations, vendor registration, local small business reserve contracting, and contract awards.',
    phone: '240-740-7600',
    tty: '301-251-4850',
    email: 'procurement@montgomerycountymd.gov',
    address: '27 Courthouse Square, Suite 330, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 11,
    category: 'Business & Permits',
    overview:
      'The Office of Procurement manages competitive bidding, vendor registration, and contract compliance for businesses seeking to do work with Montgomery County.',
    divisions: [
      {
        name: 'Solicitations & Contract Awards',
        description: 'Publishes open RFPs, bids, contract awards, and solicitation addenda.',
        contact: '240-740-7600',
      },
      {
        name: 'Vendor Support & Local Small Business Reserve',
        description: 'Helps local, minority, female, and disabled-owned businesses register and compete for contracts.',
      },
    ],
    programs: [
      {
        title: 'Local Small Business Reserve Program (LSBRP)',
        description: 'Reserves eligible county solicitations exclusively for qualified small businesses in Montgomery County.',
        eligibility: 'Small businesses registered in the county LSBRP database',
        actionLabel: 'Ask about vendor bids',
        mc311Topic: 'Small Business Support & Licensing',
      },
    ],
    locations: [
      {
        name: 'Office of Procurement',
        address: '27 Courthouse Square, Suite 330, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Step-free entrance · Elevator access to Suite 330',
      },
    ],
    faqs: [
      {
        question: 'Where do businesses find open county bids and contracts?',
        answer: 'Visit the Businesses, Jobs & Procurement hub on this site or contact the Office of Procurement at 240-740-7600 for vendor registration steps and open solicitations.',
      },
    ],
    mc311Topic: 'Small Business Support & Licensing',
    relatedIds: ['finance', 'dps', 'dgs'],
  },
  {
    id: 'county-attorney',
    name: 'Office of the County Attorney',
    abbreviation: 'OCA',
    mission: 'Legal counsel to the County Executive, County Council, and departments; public information and legal records.',
    phone: '240-777-6700',
    tty: '301-251-4850',
    email: 'county.attorney@montgomerycountymd.gov',
    address: '101 Monroe Street, 3rd Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 5,
    category: 'Government',
    overview:
      'Provides legal advice and representation to Montgomery County Government, agencies, and commissions. Note: This office cannot give private legal advice to residents.',
    divisions: [
      {
        name: 'General Counsel & Government Operations',
        description: 'Advises the County Executive, County Council, and agencies on County Code, contracts, and Maryland Public Information Act (MPIA) compliance.',
        contact: '240-777-6700',
      },
      {
        name: 'Litigation & Risk Management',
        description: 'Handles civil litigation, property claims, and administrative hearings on behalf of Montgomery County.',
      },
    ],
    programs: [
      {
        title: 'Maryland Public Information Act (MPIA) Legal Guidance',
        description: 'Coordinates countywide legal standards for public records requests and statutory timelines.',
        actionLabel: 'Submit an MPIA request',
        mc311Topic: 'Maryland Public Information Act (MPIA) Records Request',
      },
      {
        title: 'Notice of Claim Against County',
        description: 'Information on filing a formal written claim for property damage or injury involving county operations.',
        actionLabel: 'Ask about claims process',
        mc311Topic: 'General County Question',
      },
    ],
    locations: [
      {
        name: 'Executive Office Building',
        address: '101 Monroe Street, 3rd Floor, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Accessible lobby, elevators, and restrooms',
      },
    ],
    faqs: [
      {
        question: 'Can the County Attorney give me personal legal advice?',
        answer: 'No. The Office of the County Attorney represents county government only. For free resident legal help, contact the Bar Foundation or Maryland Legal Aid through MC311.',
      },
      {
        question: 'How do I request public records under the MPIA?',
        answer: 'Submit your request directly to the department holding the records or start through MC311. Most responses are issued within 10 to 30 calendar days.',
      },
    ],
    mc311Topic: 'General County Question',
    relatedIds: ['oig', 'ocp', 'elections'],
  },
  {
    id: 'oig',
    name: 'Office of the Inspector General',
    abbreviation: 'OIG',
    mission: 'Independent audits and investigations into fraud, waste, abuse, and county program effectiveness.',
    phone: '240-777-7644',
    tty: '301-251-4850',
    email: 'ig@montgomerycountymd.gov',
    address: '51 Monroe Street, Suite 600, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM (Hotline accepts tips anytime)',
    servicesCount: 4,
    category: 'Government',
    overview:
      'The Office of the Inspector General is an independent office that investigates suspected fraud, waste, or abuse involving Montgomery County government funds, contracts, or programs.',
    divisions: [
      {
        name: 'Audit & Inspection Division',
        description: 'Conducts independent performance and compliance audits of county departments, grants, and public agencies.',
        contact: '240-777-7644',
      },
      {
        name: 'Investigations & Hotline Unit',
        description: 'Reviews confidential whistleblower complaints and investigates suspected misuse of taxpayer funds.',
      },
    ],
    programs: [
      {
        title: 'Confidential Fraud, Waste & Abuse Hotline',
        description: 'Residents, vendors, and employees can report suspected misuse of county resources confidentially at 240-777-7644 or ig@montgomerycountymd.gov.',
        actionLabel: 'Contact OIG via MC311',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Public Inspection & Audit Reports',
        description: 'Published findings and corrective-action tracking across county departments, MCPS, Montgomery College, and WSSC Water.',
        actionLabel: 'Request an OIG report',
        mc311Topic: 'General County Question',
      },
    ],
    faqs: [
      {
        question: 'How do I report fraud, waste, or abuse in county government?',
        answer: 'Call the OIG Hotline at 240-777-7644 or email ig@montgomerycountymd.gov. Reports can be made confidentially.',
      },
      {
        question: 'Can I remain anonymous when submitting a tip?',
        answer: 'Yes. Whistleblowers and residents may submit tips anonymously and are protected from retaliation under County law.',
      },
    ],
    mc311Topic: 'General County Question',
    relatedIds: ['county-attorney', 'omb', 'finance'],
  },
  {
    id: 'sao',
    name: "State's Attorney's Office",
    abbreviation: 'SAO',
    mission: 'Prosecution of criminal offenses, victim and witness services, community outreach, and diversion programs.',
    phone: '240-777-7300',
    tty: '301-251-4850',
    email: 'sao@montgomerycountymd.gov',
    address: '50 Maryland Avenue, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 8,
    category: 'Public Safety',
    overview:
      "The Montgomery County State's Attorney's Office is an independent elected office responsible for prosecuting criminal cases and supporting crime victims and witnesses.",
    divisions: [
      {
        name: 'Victim & Witness Services',
        description: 'Provides court accompaniment, protective order guidance, restitution info, and crisis referrals.',
        contact: '240-777-7300',
      },
      {
        name: 'Community Outreach & Diversion',
        description: 'Coordinates restorative justice, truancy prevention, and youth education programs.',
      },
    ],
    mc311Topic: 'General County Question',
    relatedIds: ['police', 'sheriff', 'docr'],
  },
  {
    id: 'sheriff',
    name: "Sheriff's Office",
    abbreviation: 'MCSO',
    mission: 'Court security, domestic violence protective orders, warrants, child support enforcement, and evictions.',
    phone: '240-777-7000',
    tty: '301-251-4850',
    email: 'sheriff@montgomerycountymd.gov',
    address: '50 Maryland Avenue, North T400, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 4:30 PM (24/7 Domestic Violence line: 240-777-7016)',
    servicesCount: 9,
    category: 'Public Safety',
    overview:
      "The Montgomery County Sheriff's Office secures county courts, serves civil and criminal process, supports domestic violence survivors, and executes court-ordered evictions.",
    divisions: [
      {
        name: 'Domestic Violence & Protective Orders',
        description: '24-hour assistance line: 240-777-7016.',
        contact: '240-777-7016',
      },
      {
        name: 'Evictions & Warrants Information',
        description: 'Scheduled eviction checks and warrant status inquiries.',
        contact: '240-777-7130',
      },
    ],
    faqs: [
      {
        question: 'Who do I call about a scheduled court-ordered eviction?',
        answer: "Call the Sheriff's Office Evictions line at 240-777-7130. If you are facing an eviction notice and need emergency rent help, dial 311 and say 'housing emergency'.",
      },
    ],
    mc311Topic: 'Tenant Rights or Code Inspection',
    relatedIds: ['sao', 'police', 'dhca'],
  },
  {
    id: 'omb',
    name: 'Office of Management and Budget',
    abbreviation: 'OMB',
    mission: 'Prepares the annual operating and capital budgets, publishes Open Budget data, and tracks performance.',
    phone: '240-777-2800',
    tty: '301-251-4850',
    email: 'omb@montgomerycountymd.gov',
    address: '101 Monroe Street, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 6,
    category: 'Government',
    overview:
      'OMB prepares the County Executive’s recommended Operating Budget and Capital Improvements Program (CIP) and publishes transparent Open Budget reports for residents.',
    divisions: [
      {
        name: 'Operating Budget & Fiscal Analysis',
        description: 'Develops annual department budgets, multi-year fiscal plans, and taxpayer revenue forecasts.',
        contact: '240-777-2800',
      },
      {
        name: 'Capital Improvements Program (CIP)',
        description: 'Tracks 6-year capital investments in schools, libraries, parks, transit corridors, and facilities.',
      },
    ],
    programs: [
      {
        title: 'Open Budget & CountyStat Performance',
        description: 'Explore interactive line-by-line spending, capital project timelines, and public budget forums.',
        actionLabel: 'Ask about budget forums',
        mc311Topic: 'General County Question',
      },
    ],
    faqs: [
      {
        question: 'When can residents testify on the annual county budget?',
        answer: 'The County Executive hosts budget listening forums in the fall and winter, and the County Council holds public hearings in April before final adoption in May.',
      },
    ],
    mc311Topic: 'General County Question',
    relatedIds: ['finance', 'oig', 'tebs'],
  },
  {
    id: 'regional-centers',
    name: 'Regional Services Centers',
    abbreviation: 'RSC',
    mission: 'Five neighborhood hubs connecting residents, businesses, and civic groups to county programs locally.',
    phone: '240-777-5300',
    tty: '301-251-4850',
    email: 'regional.centers@montgomerycountymd.gov',
    address: 'One Veterans Place, Silver Spring, MD 20910',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 10,
    category: 'Government',
    overview:
      'Montgomery County operates five Regional Services Centers—Bethesda-Chevy Chase, East County, Mid-County (Wheaton), Silver Spring, and Upcounty (Germantown)—bringing local problem-solving and community boards close to home.',
    divisions: [
      {
        name: 'Citizens Advisory Boards',
        description: 'Neighborhood volunteer boards advising the County Executive and Council on local traffic, land use, and services.',
        contact: '240-777-5300',
      },
      {
        name: 'Urban Districts (Bethesda, Silver Spring, Wheaton)',
        description: 'Maintains clean, safe, welcoming downtown streetscapes, public plazas, and free community concerts.',
      },
    ],
    programs: [
      {
        title: 'Neighborhood Problem Solving & Community Events',
        description: 'Connect with your regional director for civic association partnerships, plaza permits, and local service coordination.',
        actionLabel: 'Contact your Regional Center',
        mc311Topic: 'General County Question',
      },
    ],
    locations: [
      {
        name: 'Bethesda-Chevy Chase Regional Services Center',
        address: '4805 Edgemoor Lane, Bethesda, MD 20814 · 240-777-8200',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
      {
        name: 'East County Regional Services Center',
        address: '3300 Briggs Chaney Road, Silver Spring, MD 20904 · 240-777-8400',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
      {
        name: 'Mid-County Regional Services Center (Wheaton)',
        address: '2424 Reedie Drive, Wheaton, MD 20902 · 240-777-8101',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
      {
        name: 'Silver Spring Regional Services Center',
        address: 'One Veterans Place, Silver Spring, MD 20910 · 240-777-5300',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
      {
        name: 'Sidney Kramer Upcounty Regional Services Center',
        address: '12900 Middlebrook Road, Germantown, MD 20874 · 240-777-8040',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
    ],
    faqs: [
      {
        question: 'Can civic associations reserve meeting rooms at Regional Services Centers?',
        answer: 'Yes. Community groups can request meeting rooms and civic plaza spaces through CUPF or directly with their regional center.',
      },
    ],
    mc311Topic: 'General County Question',
    relatedIds: ['dhhs', 'gilchrist', 'cupf'],
  },
  {
    id: 'gilchrist',
    name: 'Gilchrist Immigrant Resource Center',
    abbreviation: 'GIRC',
    mission: 'Free ESOL classes, citizenship prep, legal clinics, and multilingual navigation for immigrant residents.',
    phone: '240-777-4940',
    tty: '301-251-4850',
    email: 'gilchristcenter@montgomerycountymd.gov',
    address: '11002 Veirs Mill Rd, Suite 506, Wheaton, MD 20902',
    hours: 'Mon–Fri (hours vary by branch)',
    servicesCount: 9,
    category: 'Health & Social',
    overview:
      'The Gilchrist Immigrant Resource Center serves as a welcoming front door for newcomers and immigrant families—offering free English conversation classes, citizenship workshops, legal referrals, and navigation in multiple languages.',
    divisions: [
      {
        name: 'Multilingual Information & Referral',
        description: 'One-on-one help connecting newcomers to healthcare, housing, schools, and job training in Spanish, French, Amharic, Chinese, Korean, and more.',
        contact: '240-777-4940',
      },
      {
        name: 'ESOL & Citizenship Education',
        description: 'Free beginner-to-advanced English classes, computer literacy, and U.S. naturalization exam preparation.',
      },
    ],
    programs: [
      {
        title: 'Free Legal Clinics & Pro Bono Referrals',
        description: 'Monthly immigration and family legal clinics staffed by volunteer attorneys.',
        actionLabel: 'Request legal clinic schedule',
        mc311Topic: 'General County Question',
      },
      {
        title: 'English (ESOL) & Citizenship Classes',
        description: 'In-person and online classes hosted at Wheaton, Gaithersburg, and East County libraries.',
        actionLabel: 'Ask about ESOL registration',
        mc311Topic: 'General County Question',
      },
    ],
    locations: [
      {
        name: 'Wheaton Main Office',
        address: 'Westfield South Building, 11002 Veirs Mill Rd, Suite 506, Wheaton, MD 20902',
        hours: 'Mon–Fri, 9:00 AM – 5:00 PM',
        accessibility: 'Step-free entrance · Near Wheaton Metro',
      },
      {
        name: 'Gaithersburg Office',
        address: 'Gaithersburg Library (2nd Floor), 18330 Montgomery Village Ave, Gaithersburg, MD 20879',
        hours: 'Call 240-777-4940 for current weekly hours',
        accessibility: 'Elevator access · Public transit accessible',
      },
    ],
    faqs: [
      {
        question: 'Are Gilchrist Center classes and navigation services free?',
        answer: 'Yes. County information referrals, ESOL conversation circles, and many citizenship/legal workshops are free and available regardless of immigration status.',
      },
    ],
    featuredServiceIds: ['gilchrist-center'],
    mc311Topic: 'General County Question',
    relatedIds: ['dhhs', 'mcpl', 'regional-centers'],
  },
];
