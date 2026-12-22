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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/department-health-human-services/contact-department-health-human-services
    // https://www.montgomerycountymd.gov/department-health-human-services/dhhs-offices
    // https://www.montgomerycountymd.gov/department-health-human-services/about-us/behavioral-health-crisis-services/crisis-center
    // https://www.montgomerycountymd.gov/mc311-contact-center/about-mc311
    phone: '240-777-0311',
    tty: '301-251-4850',
    email: 'HHSmail@montgomerycountymd.gov',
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
        contact: '240-777-0311',
      },
      {
        name: 'Behavioral Health and Crisis Services',
        description: '24-hour mobile crisis response, mental health counseling referrals, and substance use recovery navigation.',
        contact: '240-777-4000',
      },
      {
        name: 'Child, Youth and Family Services',
        description: 'Child welfare protection, early childhood care support, and family preservation programs. The number below is the 24-hour hotline to report child abuse or neglect.',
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
        description: 'Free mental health crisis help by phone at 240-777-4000 or in person at 1301 Piccard Drive, Rockville. No appointment needed.',
        eligibility: 'Montgomery County residents; bring a photo ID if you walk in',
      },
    ],
    locations: [
      {
        name: 'DHHS Headquarters',
        address: '401 Hungerford Drive, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Near the Rockville Metro station',
      },
      {
        name: 'DHHS Silver Spring Center',
        address: '8818 Georgia Avenue, Silver Spring, MD 20910',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM · Limited public assistance help Tue 5:00 – 7:00 PM',
      },
      {
        name: 'Upcounty Regional Services Center',
        address: '12900 Middlebrook Road, Germantown, MD 20874',
        hours: 'Mon–Fri, 7:45 AM – 5:00 PM (dental 8:00 AM – 4:00 PM)',
        accessibility: 'Free accessible parking',
      },
    ],
    faqs: [
      {
        question: 'Can I speak with someone in a language other than English?',
        answer: 'Yes. Call 311 (or 240-777-0311) for phone interpretation in over 150 languages, Monday through Friday, 7 AM to 7 PM.',
      },
      {
        question: 'Who should I call for an immediate mental health crisis?',
        answer: 'Call the Montgomery County Crisis Center 24/7 at 240-777-4000, dial 988 for the Suicide & Crisis Lifeline, or call 911 in a life-threatening emergency.',
      },
      {
        question: 'Do I need an appointment to apply for energy or food assistance?',
        answer: 'Call 311 (or 240-777-0311) to ask how to apply and which office to visit. The office locations and hours are listed on this page.',
      },
    ],
    languagesNote: 'Phone interpretation in 150+ languages through MC311.',
    featuredServiceIds: ['health-assistance', 'housing-tenant'],
    mc311Topic: 'Health & Energy Assistance Referral',
    relatedIds: ['dhca', 'rec', 'oemhs'],
  },
  {
    id: 'dot',
    name: 'Department of Transportation',
    abbreviation: 'MCDOT',
    mission: 'Ride On transit, Flash BRT, roads, sidewalks, bridges, traffic signals, and public parking.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/department-transportation/contact-mcdot
    // https://www.montgomerycountymd.gov/department-transportation/services/commuter-services/trips-commuter-stores
    // https://www.montgomerycountymd.gov/pothole-repair
    // https://www.montgomerycountymd.gov/department-transportation/about-mcdot/divisions/transit-services/accessibility-mcdot-transit-services-montgomery-county-md
    phone: '240-777-7170',
    tty: '301-251-4850',
    email: 'mcdot.director@montgomerycountymd.gov',
    address: '101 Monroe Street, 10th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:00 AM – 4:30 PM',
    servicesCount: 28,
    category: 'Transit & Roads',
    heroImage: COUNTY_IMAGES.transitBus,
    heroImageAlt: 'Accessible electric Ride On transit bus deploying its boarding ramp for a senior passenger in a Maryland town center.',
    overview:
      'MCDOT plans, builds, and maintains the county’s transportation network—operating Ride On and Flash bus rapid transit, maintaining county roads, managing public parking garages, and advancing Vision Zero safety improvements.',
    divisions: [
      {
        name: 'Transit Services (Ride On & Flash)',
        description: 'Daily fixed-route buses, Flash BRT corridors, zero-emission fleet upgrades, and zero-fare service for all riders.',
        contact: '240-777-5800',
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
      },
      {
        // The Mobile Commuter Store is out of service: https://www.montgomerycountymd.gov/department-transportation/services/commuter-services/mobile-commuter-store-mcs-schedule-page
        name: 'TRiPS Commuter Store (Silver Spring)',
        address: '8404 Colesville Road, Silver Spring Transit Center (2nd level), Silver Spring, MD 20910 · 240-773-8747',
        hours: 'Mon–Fri, 6:00 AM – 6:00 PM · Sat–Sun, 7:00 AM – 4:00 PM',
      },
    ],
    faqs: [
      {
        question: 'Are all Ride On buses wheelchair accessible?',
        answer: 'Yes. All Ride On buses have accessibility features and take any wheelchair the lift or ramp can carry. To ask for a change that would help you ride, contact the county ADA office at 240-777-6197.',
      },
      {
        question: 'How quickly are potholes repaired after I report one?',
        answer: 'On county roads, potholes are usually inspected and repaired within 3 business days. For numbered state roads, such as Georgia Avenue or Rockville Pike, call the State Highway Administration at 301-513-7300.',
      },
      {
        question: 'Where do I pay or contest a Montgomery County parking ticket?',
        answer: 'Use the Pay a Parking Ticket service on this portal or contact Parking Management at 240-777-8740 before the due date printed on your citation.',
      },
    ],
    accessibilityNote: 'Report damaged curb ramps, broken accessible pedestrian signals, or obstructed bus stops through MC311.',
    languagesNote: 'Phone help in 150+ languages by calling 311.',
    featuredServiceIds: ['ride-on-transit', 'pothole-road', 'parking-ticket'],
    mc311Topic: 'Pothole or Sidewalk Repair',
    responseNote: 'MC311 answers Mon–Fri, 7 AM – 7 PM. If a road hazard is an emergency, call 911. For non-emergency police help at any hour, call 301-279-8000.',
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
      'Montgomery County Public Libraries serves residents at 21 neighborhood branches—offering free books, digital media, assistive reading workstations, ESOL conversation clubs, job-search help, and public meeting rooms.',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/visiting-dps
    // https://www.montgomerycountymd.gov/department-permitting-services/contact-dps
    // https://www.montgomerycountymd.gov/department-permitting-services/all-permits/residential-permits/residential-decks-permit-process
    // https://www.montgomerycountymd.gov/department-permitting-services/all-permits/residential-permits/esolar-residential-rooftop-solar-panels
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
        name: 'Commercial and Residential Construction',
        description: 'Residential and commercial building, electrical, mechanical, plumbing, and solar panel permits and field inspections.',
        contact: '240-777-0311',
      },
      {
        name: 'Zoning and Code Compliance',
        description: 'Use-and-occupancy certificates, setback verification, signage permits, and home-based business compliance.',
      },
      {
        name: 'Fire Code Compliance',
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
        description: 'Faster online review for eligible home projects, such as decks. Some permits are issued within a few hours.',
        eligibility: 'Eligible residential scope',
        actionLabel: 'Ask about Fast-Track review',
        mc311Topic: 'Building Permit or Inspection Inquiry',
      },
      {
        title: 'Design for Life Accessibility Tax Credit',
        description: 'A property tax credit for accessibility features in a new or existing home. Email DPS.DesignforLife@montgomerycountymd.gov to ask how to apply.',
        eligibility: 'Principal residences, including condos; one application per property each tax year',
      },
    ],
    locations: [
      {
        name: 'DPS Customer Service Center (Wheaton)',
        address: '2425 Reedie Drive, 7th Floor, Wheaton, MD 20902',
        hours: 'Mon–Fri, 7:30 AM – 4:00 PM',
        accessibility: 'Near the Wheaton Metro station',
      },
    ],
    faqs: [
      {
        question: 'Do I need a permit to install residential solar panels or replace a deck?',
        answer: 'Yes. All decks need a building permit. Rooftop solar needs a building permit and an electrical permit. Some deck permits qualify for faster Fast Track review.',
      },
      {
        question: 'Can I submit plans and schedule inspections entirely online?',
        answer: 'Yes. DPS uses digital plan submission, automated status updates, and online inspection scheduling to reduce in-person trips.',
      },
    ],
    languagesNote: 'Ask permit questions in 150+ languages by calling 311.',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/department-environmental-protection/contact-us
    // https://www.montgomerycountymd.gov/department-environmental-protection/trash-recycling-yard-trim/waste-reduction-reuse-recycling-programs/recycle-home/how-report-recyclingtrash-service-complaints
    // https://www.montgomerycountymd.gov/department-environmental-protection/trash-recycling-yard-trim/waste-reduction-reuse-recycling-programs/recycling-food-scraps-food-waste/food-scraps-recycling-drop-locations
    // https://www.montgomerycountymd.gov/propertycare/rainscapes
    // https://treemontgomery.org/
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
        description: 'Rebates for projects such as rain gardens and conservation landscaping: up to $7,500 for homes and $20,000 for commercial, HOA, and other properties. Your project must be approved before you install it.',
        eligibility: 'County properties outside Rockville, Gaithersburg, and Takoma Park',
      },
      {
        title: 'Food Scraps & Composting Drop-Off',
        description: 'Drop off food scraps at county-run sites at farmers markets. Some sites close for the winter, so check the market’s hours first.',
        eligibility: 'Free for residents',
      },
    ],
    locations: [
      {
        name: 'DEP Headquarters',
        address: '2425 Reedie Drive, 4th Floor, Wheaton, MD 20902',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
        accessibility: 'Near the Wheaton Metro station',
      },
      {
        name: 'Shady Grove Processing Facility & Transfer Station',
        address: '16101 Frederick Road, Derwood, MD 20855',
        hours: 'Mon–Sat, 7:00 AM – 5:00 PM · Sun 9:00 AM – 5:00 PM (Sunday: Route 355 entrance only)',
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
    responseNote: 'To report a missed collection, call 311 (240-777-0311) by 7 PM, no later than 2 business days after your collection day. Leave your items at the curb.',
    relatedIds: ['dot', 'dgs', 'dps'],
  },
  {
    id: 'rec',
    name: 'Montgomery County Recreation',
    abbreviation: 'MCR',
    mission: 'Community centers, aquatic facilities, senior centers, youth camps, and adaptive programs.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/montgomery-county-recreation
    // https://www.montgomerycountymd.gov/montgomery-county-recreation/how/rec-assist
    // https://www.montgomerycountymd.gov/montgomery-county-recreation/activities-programs/therapeutic-recreation/inclusion-services
    // https://www.montgomerycountymd.gov/montgomery-county-recreation/memberships/center-passes
    phone: '240-777-6840',
    tty: '301-251-4850',
    email: 'recreation.customerservice@montgomerycountymd.gov',
    address: '2425 Reedie Drive, 10th Floor, Wheaton, MD 20902',
    hours: 'Mon–Fri, 8:30 AM – 4:30 PM',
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
        contact: '240-777-6840',
      },
      {
        name: 'Therapeutic & Adaptive Recreation',
        description: 'Inclusion specialists, sensory-friendly events, and adaptive sports.',
        contact: 'rec.inclusion@montgomerycountymd.gov',
      },
    ],
    programs: [
      {
        title: 'Rec Assist Financial Aid',
        description: 'Helps pay for recreation activities that cost $25 or more: $400 per eligible family member for 2027, until funds run out. You pay at least 20% of each activity.',
        eligibility: 'Residents who receive public assistance, such as SNAP, Medicaid, SSI, or free or reduced-price school meals',
        actionLabel: 'Request Rec Assist info',
        mc311Topic: 'Recreation Registration or Accommodation',
      },
      {
        title: 'Free County Recreation Center Passes',
        description: 'A free pass for fitness rooms, open gym, and game rooms at community recreation centers. It does not cover aquatic centers.',
        eligibility: 'County residents age 16 and older, with proof of residency',
      },
    ],
    locations: [
      {
        name: 'Recreation Administrative Office',
        address: '2425 Reedie Drive, 10th Floor, Wheaton, MD 20902',
        hours: 'Mon–Fri, 8:30 AM – 4:30 PM',
        accessibility: 'Near the Wheaton Metro station',
      },
      {
        name: 'Kennedy Shriver Aquatic Center',
        address: '5900 Executive Boulevard, North Bethesda, MD 20852 · 240-777-8070',
        hours: 'Mon–Fri, 6 AM – 9 PM · Sat–Sun, 8 AM – 5 PM. Pool closed Mon–Fri 3:30 – 5:30 PM, Sat 8 – 9 AM, and Sun 8 AM – noon. Holiday hours differ.',
        accessibility: 'Ramps, elevators, and pool lifts',
      },
    ],
    faqs: [
      {
        question: 'How do I request a disability accommodation for a class or summer camp?',
        answer: 'Select the accommodation option during registration or email rec.inclusion@montgomerycountymd.gov 2 to 3 weeks before the program starts.',
      },
      {
        question: 'Are recreation passes free for county residents?',
        answer: 'Yes, for community recreation centers. Residents age 16 and older can get a free pass with proof of a county address. The free pass does not cover aquatic centers.',
      },
    ],
    accessibilityNote: 'To ask for a disability accommodation, email rec.inclusion@montgomerycountymd.gov 2 to 3 weeks before the program starts.',
    languagesNote: 'Program guides and registration support available in multiple languages via MC311.',
    featuredServiceIds: ['recreation-parks', 'library-card'],
    mc311Topic: 'Recreation Registration or Accommodation',
    relatedIds: ['mcpl', 'cupf', 'dhhs'],
  },
  {
    id: 'finance',
    name: 'Department of Finance',
    abbreviation: 'FIN',
    mission: 'Property tax billing, tax credit administration, treasury, and county financial stewardship.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/department-finance
    // https://www.montgomerycountymd.gov/department-finance/taxes/county-taxes-tax-information/frequently-asked-questions
    phone: '240-777-8860',
    tty: '301-251-4850',
    email: 'finance.director@montgomerycountymd.gov',
    address: '101 Monroe Street, 15th Floor, Rockville, MD 20850',
    hours: 'Treasury counter, 27 Courthouse Square: Mon–Fri, 8:00 AM – 4:30 PM',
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
        name: 'Division of Treasury (pay or ask about taxes in person)',
        address: '27 Courthouse Square, Suite 200, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:00 AM – 4:30 PM',
      },
    ],
    faqs: [
      {
        question: 'When are Montgomery County property taxes due?',
        answer: 'Annual bills are due September 30. If you pay twice a year, payments are due September 30 and December 31. The county must have your payment by the due date; a postmark does not count.',
      },
      {
        question: 'Is there a fee to pay my tax bill online?',
        answer: 'Paying by eCheck is free. Paying by card costs 2.3% of the payment online, or 2.45% by phone at 240-777-8898.',
      },
    ],
    accessibilityNote: 'For billing help, call 311 or 240-777-0311. If you are deaf or hard of hearing, use Maryland Relay (711).',
    languagesNote: 'Billing help in 150+ languages through MC311.',
    featuredServiceIds: ['property-tax'],
    mc311Topic: 'Property Tax Billing & Credits',
    relatedIds: ['dgs', 'dps', 'dhca'],
  },
  {
    id: 'dhca',
    name: 'Housing and Community Affairs',
    abbreviation: 'DHCA',
    mission: 'Affordable housing (MPDU), tenant-landlord mediation, and neighborhood code compliance.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/department-housing-community-affairs/dhca-code-enforcement
    // https://www.montgomerycountymd.gov/department-housing-community-affairs/common-ownership-communities-coc
    // https://www.montgomerycountymd.gov/department-housing-community-affairs/moderately-priced-dwelling-units-mpdus/mpdu-program-information
    // https://www.montgomerycountymd.gov/department-housing-community-affairs/moderately-priced-dwelling-units-mpdus/mpdu-rentals
    phone: '240-777-0311',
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
        description: 'Runs the program that offers lower-cost homes to first-time buyers and renters who meet income limits.',
      },
      {
        name: 'Housing Code Enforcement',
        description: 'Inspects rental units and neighborhoods for heating, safety, mold, pest, and structural compliance.',
      },
    ],
    programs: [
      {
        title: 'Moderately Priced Dwelling Units (MPDU)',
        description: 'Lower-cost homes for eligible first-time buyers and renters. Renters apply directly to the apartment community. Buyers are chosen by drawing, with priority for people who live or work in the county.',
        eligibility: 'Income limits vary by household size',
        actionLabel: 'Ask about MPDU eligibility',
        mc311Topic: 'Tenant Rights or Code Inspection',
      },
      {
        title: 'Commission on Common Ownership Communities',
        description: 'Education and dispute-resolution support for HOA, condo, and co-op residents.',
        eligibility: 'Montgomery County communities',
      },
    ],
    locations: [
      {
        name: 'DHCA Main Office',
        address: '1401 Rockville Pike, 4th Floor, Rockville, MD 20852',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
    ],
    faqs: [
      {
        question: 'My apartment lacks heat or has a serious safety issue. What should I do?',
        answer: 'Notify your landlord in writing, and immediately request a Housing Code Enforcement inspection by calling 311. In Rockville or Gaithersburg, contact the city instead.',
      },
      {
        question: 'How do I verify if my rental property holds a county license?',
        answer: 'Call 311 or submit a Tenant Rights inquiry with the street address and DHCA staff can confirm active rental licensing.',
      },
    ],
    accessibilityNote: 'Tenants with disabilities may request guidance on reasonable accommodation and modification rights under fair housing laws.',
    languagesNote: 'The Housing Code Enforcement Handbook is available in English, Spanish, French, Korean, Chinese, and Vietnamese.',
    featuredServiceIds: ['housing-tenant', 'health-assistance'],
    mc311Topic: 'Tenant Rights or Code Inspection',
    responseNote: 'Housing code inspections usually happen within 5 business days, depending on how urgent the problem is.',
    relatedIds: ['dhhs', 'dps', 'ocp'],
  },
  {
    id: 'police',
    name: 'Department of Police',
    abbreviation: 'MCPD',
    mission: 'Community policing, neighborhood safety updates, non-emergency reporting, and school crossing.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/montgomery-county-police-department/contact-us
    // https://www.montgomerycountymd.gov/montgomery-county-police-department/districts
    // https://www.montgomerycountymd.gov/montgomery-county-police-department/how-do-i/how-make-police-report
    // https://www.montgomerycountymd.gov/montgomery-county-police-department/how-do-i/autism-intellectual-developmental-disabilities-idd-alzheimers-dementia-outreach
    phone: '301-279-8000',
    tty: '301-251-4850',
    email: 'mcpd@montgomerycountymd.gov',
    address: '100 Edison Park Drive, Gaithersburg, MD 20878',
    hours: '24/7 (Call 911 for emergencies)',
    servicesCount: 12,
    category: 'Safety & Justice',
    overview:
      'The Montgomery County Department of Police serves more than 1 million residents through six district stations, traffic safety patrols, and school crossing guards.',
    divisions: [
      {
        name: 'Six District Patrol Stations',
        description: 'Rockville, Bethesda, Silver Spring, Wheaton, Germantown, and Gaithersburg stations providing 24/7 neighborhood response.',
        contact: '301-279-8000',
      },
      {
        name: 'Traffic Division & Crossing Guards',
        description: 'School zone safety, crash investigation, and speed/red-light safety camera coordination.',
        contact: '240-773-6600',
      },
    ],
    programs: [
      {
        title: 'Autism/IDD, Alzheimer’s & Dementia Outreach',
        description: 'Helps families prevent wandering, with a safety kit, education, and follow-up after police calls. Call 240-773-6525.',
        eligibility: 'County residents and caregivers',
        actionLabel: 'Ask about safety outreach',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Make a Police Report',
        description: 'For a non-emergency report, call 301-279-8000 or go to your district police station.',
        eligibility: 'Non-emergencies only; call 911 if there is a threat to life or property',
      },
    ],
    locations: [
      {
        name: 'Public Safety Headquarters',
        address: '100 Edison Park Drive, Gaithersburg, MD 20878',
        hours: 'Call 301-279-8000 for lobby hours',
      },
    ],
    faqs: [
      {
        question: 'When should I call 911 versus 301-279-8000?',
        answer: 'Call 911 for any emergency involving immediate danger, injury, or crime in progress. Use 301-279-8000 for non-emergency police reports and follow-ups.',
      },
    ],
    accessibilityNote: 'Text-to-911 and TTY relay services are supported across Montgomery County emergency communications.',
    mc311Topic: 'General County Question',
    responseNote: 'Emergency calls dispatch immediately; non-emergency calls are triaged by priority.',
    relatedIds: ['fire', 'oemhs', 'mcasac'],
  },
  {
    id: 'fire',
    name: 'Fire and Rescue Service',
    abbreviation: 'MCFRS',
    mission: 'Fire suppression, EMS, home smoke alarm checks, and community emergency preparedness.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/montgomery-county-fire-rescue-service/connect-mcfrs
    // https://www.montgomerycountymd.gov/montgomery-county-fire-rescue-service/public-education/public-education-programs-services/home-fire-safety-visit-program
    // https://www.montgomerycountymd.gov/montgomery-county-fire-rescue-service/about-us
    phone: '240-777-0311',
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
        description: 'Career and volunteer firefighters, EMTs, and paramedics who respond 24/7.',
        contact: '911 (emergency)',
      },
      {
        name: 'Community Risk Reduction',
        description: 'Free home fire safety visits and fire safety education.',
        contact: '240-777-0311',
      },
    ],
    programs: [
      {
        title: 'Home Fire Safety Visits',
        description: 'Staff check your smoke alarms by appointment. Free alarms are for people at higher risk, such as older adults and people with disabilities. Staff do not install or replace hardwired alarms. For an urgent smoke alarm problem, call 301-279-8000.',
        eligibility: 'Free for county residents; if you rent, your landlord must provide the alarms',
        actionLabel: 'Request smoke alarm visit',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Car Seat Safety Checks',
        description: 'Get help installing a child safety seat. Call 240-777-2223.',
        eligibility: 'County residents, by appointment',
      },
    ],
    locations: [
      {
        name: 'MCFRS Headquarters',
        address: '100 Edison Park Drive, Gaithersburg, MD 20878',
        hours: 'Call 311 before you visit',
      },
    ],
    faqs: [
      {
        question: 'Are specialized smoke alarms available for residents who are deaf or hard of hearing?',
        answer: 'Yes, but the county has a limited number. Ask when you schedule a home fire safety visit, or call 311.',
      },
    ],
    accessibilityNote: 'The county has a limited number of smoke alarms for people who are deaf or hard of hearing. Call 311 to ask.',
    mc311Topic: 'General County Question',
    responseNote: 'Emergency fire and EMS respond 24/7 via 911.',
    relatedIds: ['police', 'oemhs', 'dps'],
  },
  {
    id: 'elections',
    name: 'Board of Elections',
    abbreviation: 'BOE',
    mission: 'Voter registration, mail-in ballots, accessible polling places, and election results.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://mcg.montgomerycountymd.gov/elections/index2.html
    // https://mcg.montgomerycountymd.gov/Elections/ElectionJudge/Overview.html
    // https://mcg.montgomerycountymd.gov/Elections/Accessibility/voting-assistance.html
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
        description: 'Help voters and earn a stipend after training. Workers who speak Spanish and other languages are needed. Call 240-777-8533.',
        eligibility: 'Registered Maryland voters age 16+; under 18 need a signed permission slip',
      },
    ],
    locations: [
      {
        name: 'Board of Elections Main Office',
        address: '18753 N. Frederick Avenue, Suite 210, Gaithersburg, MD 20879',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
    ],
    faqs: [
      {
        question: 'Can I vote by mail in every election?',
        answer: 'Yes. Any registered Montgomery County voter may request a mail-in ballot or join the permanent mail-in ballot list.',
      },
      {
        question: 'What help is available at polling places if I have a disability?',
        answer: 'Voting places in the county are accessible, and you can ask for aids or help so you can vote privately and on your own. Call 240-777-8500 with questions or to report a barrier.',
      },
    ],
    accessibilityNote: 'Voting places in the county are accessible. If you have a disability and need help or meet a barrier, call 240-777-8500 or Maryland Relay (711).',
    languagesNote: 'The 2026 voter guide came in English, Spanish, Amharic, Chinese, French, Korean, and Vietnamese. Each polling place must have a Spanish-speaking worker.',
    mc311Topic: 'General County Question',
    relatedIds: ['ohr', 'dgs', 'tebs'],
  },
  {
    id: 'ohr',
    name: 'Office of Human Resources',
    abbreviation: 'OHR',
    mission: 'County recruitment, inclusive hiring accommodations, benefits, and workforce training.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/office-human-resources/mcg-careers/contact-us
    // https://www.montgomerycountymd.gov/office-human-resources/mcg-careers/reasonable-accommodations
    phone: '240-777-5000',
    tty: '301-251-4850',
    email: 'ohr@montgomerycountymd.gov',
    address: '101 Monroe Street, 7th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:00 AM – 4:00 PM',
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
        hours: 'Mon–Fri, 8:00 AM – 4:00 PM',
        accessibility: 'The office is accessible and has public computers',
      },
    ],
    faqs: [
      {
        question: 'Can I request extra time or an ASL interpreter for a job interview?',
        answer: 'Yes. Email your request to OHR@montgomerycountymd.gov. For a county career fair, email at least 5 business days ahead.',
      },
    ],
    accessibilityNote: 'If you need an accommodation for any part of the hiring process, email OHR@montgomerycountymd.gov.',
    languagesNote: 'Multilingual job help is supported through MC311.',
    featuredServiceIds: ['county-jobs'],
    mc311Topic: 'Employment & Application Help',
    relatedIds: ['elections', 'tebs', 'dgs'],
  },
  {
    id: 'abs',
    name: 'Alcohol Beverage Services',
    abbreviation: 'ABS',
    mission: 'County-run wholesale alcohol distribution, retail stores, licensing, and responsible-service education.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/alcohol-beverage-services
    // https://www.montgomerycountymd.gov/alcohol-beverage-services/contact-abs
    phone: '240-777-1900',
    tty: '301-251-4850',
    email: 'ABS@montgomerycountymd.gov',
    address: '201 Edison Park Drive, Gaithersburg, MD 20878',
    hours: 'Mon–Fri, 8:00 AM – 5:00 PM (Store hours vary)',
    servicesCount: 11,
    category: 'Business & Consumer',
    overview:
      'Alcohol Beverage Services (ABS) oversees wholesale distribution for restaurants and stores, operates Montgomery County retail stores, and enforces liquor licensing laws.',
    divisions: [
      {
        name: 'Retail Operations',
        description: 'Operates county-owned wine, beer, and spirits stores and special lotteries.',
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
        description: 'Check product availability and store hours across Montgomery County before you visit.',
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
      },
    ],
    languagesNote: 'Licensee education and customer support available in multiple languages via MC311.',
    featuredServiceIds: ['business-license'],
    mc311Topic: 'Small Business Support & Licensing',
    relatedIds: ['dps', 'ocp', 'finance'],
  },
  {
    id: 'ocp',
    name: 'Office of Consumer Protection',
    abbreviation: 'OCP',
    mission: 'Enforces consumer protection laws, resolves marketplace disputes, and educates residents against scams.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/office-consumer-protection/contact-us
    // https://www.montgomerycountymd.gov/office-consumer-protection/about-ocp
    // https://www.montgomerycountymd.gov/office-consumer-protection/about-ocp/frequently-asked-questions
    // https://www.montgomerycountymd.gov/office-consumer-protection/disclosure-merchant-complaint-records
    phone: '240-777-3636',
    tty: '301-251-4850',
    email: 'consumerprotection@montgomerycountymd.gov',
    address: '100 Maryland Avenue, Suite 3600, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 4:00 PM',
    servicesCount: 10,
    category: 'Business & Consumer',
    overview:
      'The Office of Consumer Protection investigates unfair or deceptive business practices, mediates complaints between residents and merchants, licenses auto-repair, towing, and some other businesses, and warns communities about emerging scams.',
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
        hours: 'Mon–Fri, 8:30 AM – 4:00 PM (walk-ins welcome)',
      },
    ],
    faqs: [
      {
        question: 'Is there a fee to file a complaint with Consumer Protection?',
        answer: 'No. OCP investigation and dispute mediation services are completely free to consumers.',
      },
      {
        question: 'Can I check a contractor’s complaint history before hiring them?',
        answer: 'Yes. OCP has an online search of complaints filed in the last 3 years, or you can call 240-777-3636. Home-improvement contractors are licensed by the state (MHIC), not the county.',
      },
    ],
    mc311Topic: 'General County Question',
    responseNote: 'After you file a complaint, you get a complaint number, then a letter with your investigator’s contact information. OCP tries to finish within 45 business days.',
    relatedIds: ['dhca', 'dps', 'abs'],
  },
  {
    id: 'oemhs',
    name: 'Emergency Management and Homeland Security',
    abbreviation: 'OEMHS',
    mission: 'Coordinates emergency alerts, severe weather preparedness, mitigation, and disaster recovery.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/office-emergency-management-homeland-security
    // https://www.montgomerycountymd.gov/office-emergency-management-homeland-security/contact-oemhs
    phone: '240-777-2300',
    tty: '301-251-4850',
    email: 'Emergency.Management@montgomerycountymd.gov',
    address: '100 Edison Park Drive, Suite 1S31, Gaithersburg, MD 20878',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM. The phone is not monitored 24/7; call 911 in an emergency.',
    servicesCount: 8,
    category: 'Safety & Justice',
    overview:
      'OEMHS prepares Montgomery County for severe weather, flooding, power outages, and major emergencies—managing Alert Montgomery notifications, coordinating the Emergency Operations Center, and helping families build practical preparedness plans.',
    divisions: [
      {
        name: 'Preparedness and Outreach',
        description: 'Countywide emergency response plans, evacuation routes, and neighborhood resilience training.',
        contact: '240-777-2300',
      },
      {
        name: 'Risk Reduction and Resilience',
        description: 'Operates Alert Montgomery text/email/voice alerts.',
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
      },
    ],
    faqs: [
      {
        question: 'How do I receive emergency alerts if I am deaf or hard of hearing?',
        answer: 'Sign up for Alert Montgomery to get emergency alerts by text message and email.',
      },
    ],
    accessibilityNote: 'To get a printed emergency workbook, including in Braille, call 311 or email Emergency.Management@montgomerycountymd.gov.',
    languagesNote: 'Recent Alert Montgomery messages can be translated on the county’s Alert Montgomery Translations page.',
    mc311Topic: 'General County Question',
    responseNote: 'During active storms or emergencies, real-time updates post continuously via Alert Montgomery.',
    relatedIds: ['fire', 'police', 'dhhs'],
  },
  {
    id: 'dgs',
    name: 'Department of General Services',
    abbreviation: 'DGS',
    mission: 'Manages county buildings, energy conservation, fleet services, facilities design, and central operations.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/department-general-services
    // https://www.montgomerycountymd.gov/government/policies/accessibility
    // https://www.montgomerycountymd.gov/government/departments-agencies/department-general-services/dgs-divisions-offices/americans-disabilities-compliance-program/ada-division-i-want
    phone: '240-777-0311',
    tty: '301-251-4850',
    email: 'dgsinfo@montgomerycountymd.gov',
    address: '101 Monroe Street, 9th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 11,
    category: 'Environment & Property',
    heroImage: COUNTY_IMAGES.heroCivic,
    heroImageAlt: 'Contemporary limestone and glass Montgomery County municipal building framed by accessible plaza walkways.',
    overview:
      'The Department of General Services designs, builds, maintains, and decarbonizes county-owned buildings—libraries, recreation centers, fire stations, and offices—while housing the county’s ADA Title II Compliance Office.',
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
      },
    ],
    faqs: [
      {
        question: 'How far in advance should I request an ASL interpreter for a county meeting?',
        answer: 'Ask as early as you can, and give at least 3 business days’ notice. Check the meeting notice, because some boards ask for more. Contact the office holding the meeting, or the ADA office at 240-777-6197.',
      },
    ],
    accessibilityNote: 'To report an access barrier or ask for an accommodation, call the ADA office at 240-777-6197 or email adacompliance@montgomerycountymd.gov. Allow 2 weeks for Braille and 1 week for large print.',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/animal-services-adoption-center/about-mcasac/contact-us
    // https://www.montgomerycountymd.gov/animal-services-adoption-center/about-mcasac/location
    // https://www.montgomerycountymd.gov/animal-services-adoption-center/pet-resource-center/wellness-vaccine-clinics
    // https://www.montgomerycountymd.gov/animal-services-adoption-center/pet-licensing
    phone: '240-773-5900',
    tty: '301-251-4850',
    email: 'AdoptMCASAC@montgomerycountymd.gov',
    address: '7315 Muncaster Mill Road, Derwood, MD 20855',
    hours: 'Mon, Tue, Thu, Fri 12 PM – 7 PM · Sat–Sun 11 AM – 5 PM · Closed Wed and county holidays',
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
        description: 'County pet licenses, required for dogs and cats over 4 months old, and vaccine clinics. Rockville and Gaithersburg issue their own licenses.',
        contact: 'PetLicensing@montgomerycountymd.gov',
      },
    ],
    programs: [
      {
        title: 'Pet Vaccine Clinics',
        description: 'Wednesdays, 9:30 AM to noon, by appointment only. Rabies shots are free with a county pet license, or $4 for Rockville and Gaithersburg city residents.',
        eligibility: 'Montgomery County residents',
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
        hours: 'Mon, Tue, Thu, Fri 12 PM – 7 PM · Sat–Sun 11 AM – 5 PM · Closed Wed and county holidays. To adopt, arrive at least 1 hour before closing.',
      },
    ],
    faqs: [
      {
        question: 'What should I do if I find a stray or injured animal?',
        answer: 'Keep a safe distance and call non-emergency dispatch at 301-279-8000 so an Animal Services officer can safely assist.',
      },
    ],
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/technology-enterprise-business-solutions
    // https://www.montgomerycountymd.gov/office-broadband-programs
    phone: '240-777-2903',
    tty: '301-251-4850',
    email: 'gail.roper@montgomerycountymd.gov',
    address: '101 Monroe Street, 13th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
    servicesCount: 8,
    category: 'Government',
    overview:
      'TEBS powers the digital backbone of Montgomery County—expanding affordable high-speed broadband (ultraMontgomery), maintaining county websites and open data portals, safeguarding cybersecurity, and improving online resident accessibility.',
    divisions: [
      {
        name: 'Digital Equity & Broadband',
        description: 'Connects residents, seniors, and small businesses to affordable internet, Wi-Fi hubs, and devices.',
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
        title: 'Montgomery Connects',
        description: 'Works to help residents get home internet, a computer, and technology training. MoCoNet is a county internet option for residents with low incomes or special needs.',
        actionLabel: 'Report website accessibility issue',
        mc311Topic: 'ADA / ASL / Translation Accommodation',
      },
    ],
    locations: [
      {
        name: 'TEBS Offices — Executive Office Building',
        address: '101 Monroe Street, 13th Floor, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
    ],
    faqs: [
      {
        question: 'How do I report a broken link or accessibility problem on a county webpage?',
        answer: 'Select "Report website accessibility issue" on this page or dial 311 so the digital accessibility team can review and fix it.',
      },
    ],
    mc311Topic: 'ADA / ASL / Translation Accommodation',
    relatedIds: ['mcpl', 'dgs', 'elections'],
  },
  {
    id: 'docr',
    name: 'Correction and Rehabilitation',
    abbreviation: 'DOCR',
    mission: 'Detention services, pretrial supervision, reentry education, and rehabilitation programs.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/montgomery-county-department-correction-rehabilitation/contact-us
    // https://www.montgomerycountymd.gov/montgomery-county-department-correction-rehabilitation/inmate-resident-visiting
    phone: '240-777-9976',
    tty: '301-251-4850',
    email: 'DOCRdirectoroffice@montgomerycountymd.gov',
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
        contact: '240-773-9701',
      },
      {
        name: 'Pre-Release and Reentry Services',
        description: 'Vocational training, GED preparation, housing linkages, and family reconnection support.',
        contact: '240-773-4200',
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
        hours: 'Visiting: Sun–Tue and Thu–Sat, 8–11 AM, 1:30–4 PM, and 6–8:30 PM. Days depend on the housing unit, so call 240-773-9701 first.',
      },
    ],
    faqs: [
      {
        question: 'Where can families confirm visitor hours and approved items?',
        answer: 'Call the visiting desk before you travel: 240-773-9701 for the Correctional Facility in Boyds, or 240-777-9899 for the Detention Center in Rockville.',
      },
    ],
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/community-use-public-facilities
    // https://www.montgomerycountymd.gov/community-use-public-facilities/about-us/find-our-office-locations
    // https://www.montgomerycountymd.gov/community-use-public-facilities/programs/facility-fee-assistance-program-ffap
    phone: '240-777-2725',
    tty: '301-251-4850',
    email: 'cupf@montgomerycountymd.gov',
    address: '2425 Reedie Drive, 9th Floor, Wheaton, MD 20902',
    hours: 'Mon–Fri, 9:00 AM – 5:00 PM',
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
        address: '2425 Reedie Drive, 9th Floor, Wheaton, MD 20902',
        hours: 'Mon–Fri, 9:00 AM – 5:00 PM',
        accessibility: 'Near the Wheaton Metro station',
      },
    ],
    faqs: [
      {
        question: 'Can small nonprofit or neighborhood groups reserve a meeting room for free?',
        answer: 'Fees usually apply. Nonprofits that serve vulnerable youth or people with low incomes can apply for Facility Fee Assistance. Allow 30 days.',
      },
    ],
    languagesNote: 'Scheduling assistance available in multiple languages via MC311.',
    featuredServiceIds: ['recreation-parks'],
    mc311Topic: 'General County Question',
    relatedIds: ['rec', 'mcpl', 'dgs'],
  },
  {
    id: 'procurement',
    name: 'Office of Procurement',
    abbreviation: 'PRO',
    mission: 'County bids, solicitations, vendor registration, local small business reserve contracting, and contract awards.',
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/office-procurement
    // https://www.montgomerycountymd.gov/office-procurement/division-business-relations-compliance-dbrc/local-small-business-reserve-program-lsbrp
    phone: '240-777-9900',
    tty: '301-251-4850',
    email: 'procure@montgomerycountymd.gov',
    address: '101 Monroe Street, 11th Floor, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:00 AM – 4:30 PM',
    servicesCount: 11,
    category: 'Business & Permits',
    overview:
      'The Office of Procurement manages competitive bidding, vendor registration, and contract compliance for businesses seeking to do work with Montgomery County.',
    divisions: [
      {
        name: 'Solicitations & Contract Awards',
        description: 'Publishes open RFPs, bids, contract awards, and solicitation addenda.',
        contact: '240-777-9900',
      },
      {
        name: 'Vendor Support & Local Small Business Reserve',
        description: 'Helps local, minority, female, and disabled-owned businesses register and compete for contracts.',
      },
    ],
    programs: [
      {
        title: 'Local Small Business Reserve Program (LSBRP)',
        description: 'Reserves some county contracts for certified local small businesses. Questions: 240-777-9913 or lsbrp@montgomerycountymd.gov.',
        eligibility: 'Independently owned businesses based mainly in the county, within size limits, and certified by the county',
        actionLabel: 'Ask about vendor bids',
        mc311Topic: 'Small Business Support & Licensing',
      },
    ],
    locations: [
      {
        name: 'Office of Procurement',
        address: '101 Monroe Street, 11th Floor, Rockville, MD 20850',
        hours: 'Mon–Fri, 8:00 AM – 4:30 PM',
      },
    ],
    faqs: [
      {
        question: 'Where do businesses find open county bids and contracts?',
        answer: 'Visit the Businesses, Jobs & Procurement hub on this site or contact the Office of Procurement at 240-777-9900 for vendor registration steps and open solicitations.',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/office-county-attorney/services-resources/frequently-discussed-topics
    // https://oag.maryland.gov/resources-info/Pages/public-information-act-faq.aspx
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
      },
    ],
    faqs: [
      {
        question: 'Can the County Attorney give me personal legal advice?',
        answer: 'No. The Office of the County Attorney represents county government only. To find a private lawyer, call the Bar Association’s referral service at 301-279-9100. If you have a low income, call Maryland Legal Aid at 240-314-0373 or 855-880-9487.',
      },
      {
        question: 'How do I request public records under the MPIA?',
        answer: 'Submit your request directly to the department holding the records or start through MC311. Agencies are normally expected to respond within 30 days, and some requests take longer.',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/office-inspector-general/contact-inspector-generals-office
    // https://www.montgomerycountymd.gov/office-inspector-general/report-fraud-waste-abuse-related-activities-county-government
    // https://www.montgomerycountymd.gov/office-inspector-general/agencies-we-oversee
    phone: '240-777-7644',
    tty: '301-251-4850',
    email: 'ig@montgomerycountymd.gov',
    address: '51 Monroe Street, Suite 600, Rockville, MD 20850',
    hours: 'Hotline staffed Mon–Fri, 8:00 AM – 5:00 PM',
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
        description: 'Reviews complaints and investigates suspected misuse of taxpayer funds.',
      },
    ],
    programs: [
      {
        title: 'Fraud, Waste & Abuse Hotline',
        description: 'Residents, vendors, and employees can report suspected misuse of county resources at 240-777-7644 or ig@montgomerycountymd.gov.',
        actionLabel: 'Contact OIG via MC311',
        mc311Topic: 'General County Question',
      },
      {
        title: 'Public Inspection & Audit Reports',
        description: 'Published findings and corrective-action tracking across county departments, MCPS, Montgomery College, and the Housing Opportunities Commission.',
        actionLabel: 'Request an OIG report',
        mc311Topic: 'General County Question',
      },
    ],
    faqs: [
      {
        question: 'How do I report fraud, waste, or abuse in county government?',
        answer: 'Call the OIG Hotline at 240-777-7644 or email ig@montgomerycountymd.gov.',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/states-attorneys-office
    phone: '240-777-7300',
    tty: '301-251-4850',
    email: 'states.attorney@montgomerycountymd.gov',
    address: '50 Maryland Avenue, 5th Floor, North Tower, Rockville, MD 20850',
    hours: 'Mon–Fri, 8:00 AM – 5:00 PM',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/government/departments-agencies/sheriffs-office/contact-us/visit-sheriffs-office
    // https://www.montgomerycountymd.gov/sheriffs-office/sections/domestic-violence
    // https://www.montgomerycountymd.gov/sheriffs-office/sections/evictions
    phone: '240-777-7000',
    tty: '301-251-4850',
    email: 'sheriff@montgomerycountymd.gov',
    address: '50 Maryland Avenue, Room T400, Rockville, MD 20850',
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
        description: 'Scheduled eviction checks (8 AM – 4 PM) and warrant status inquiries.',
        contact: '240-777-7130',
      },
    ],
    faqs: [
      {
        question: 'Who do I call about a scheduled court-ordered eviction?',
        answer: "Call the Sheriff's Office Evictions line at 240-777-7130. For help with rent or an eviction notice, call 211 or 311. For legal help, call the District Court Help Center at 410-260-1392.",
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/office-management-budget/contact-us
    // https://www.montgomerycountymd.gov/government/legislative-branch/county-council/resources/operating-capital-budget-updates/budget-process
    phone: '240-777-2800',
    tty: '301-251-4850',
    email: 'omb@montgomerycountymd.gov',
    address: '101 Monroe Street, 14th Floor, Rockville, MD 20850',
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
        answer: 'The County Council holds public hearings on the capital budget in early February and on the operating budget in early April. It must take final action by June 1.',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/bethesda-chevy-chase-regional-services-center/visit-center
    // https://www.montgomerycountymd.gov/east-county-regional-services-center/visit-east-county-regional-service-center-0
    // https://www.montgomerycountymd.gov/mid-county-regional-services/contact-us
    // https://www.montgomerycountymd.gov/silver-spring-regional-services/contact-us
    // https://www.montgomerycountymd.gov/upcounty-regional-services/contact-us
    phone: '240-777-5301',
    tty: '301-251-4850',
    email: 'silver.spring@montgomerycountymd.gov',
    address: 'One Veterans Place, Silver Spring, MD 20910',
    hours: 'Hours vary by center; see each location below',
    servicesCount: 10,
    category: 'Government',
    overview:
      'Montgomery County operates five Regional Services Centers—Bethesda-Chevy Chase, East County, Mid-County (Wheaton), Silver Spring, and Upcounty (Germantown)—bringing local problem-solving and community boards close to home.',
    divisions: [
      {
        name: 'Citizens Advisory Boards',
        description: 'Neighborhood volunteer boards advising the County Executive and Council on local traffic, land use, and services.',
        contact: '240-777-5301',
      },
      {
        name: 'Urban Districts (Bethesda, Friendship Heights, Silver Spring, Wheaton)',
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
        accessibility: 'Accessible parking and building · Across from the Bethesda Metro station',
      },
      {
        name: 'East County Regional Services Center',
        address: '3300 Briggs Chaney Road, Silver Spring, MD 20904 · 240-777-8414',
        hours: 'By appointment',
        accessibility: 'Accessible parking and building',
      },
      {
        name: 'Mid-County Regional Services Center (Wheaton)',
        address: '2425 Reedie Drive, 2nd Floor, Wheaton, MD 20902 · 240-777-8101',
        hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
      },
      {
        name: 'Silver Spring Regional Services Center',
        address: 'One Veterans Place, Silver Spring, MD 20910 · 240-777-5301',
        hours: 'By appointment',
      },
      {
        name: 'Sidney Kramer Upcounty Regional Services Center',
        address: '12900 Middlebrook Road, Germantown, MD 20874 · 240-777-8040',
        hours: 'Mon–Thu, 7:45 AM – 9:00 PM · Fri, 7:45 AM – 5:00 PM',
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
    // Contact details and facts, checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/community-engagement-cluster/gilchrist-immigrant-resource-center
    // https://www.montgomerycountymd.gov/community-engagement-cluster/gilchrist-immigrant-resource-center/contact-gilchrist
    // https://www.montgomerycountymd.gov/community-engagement-cluster/gilchrist-immigrant-resource-center/programs-location
    phone: '240-777-4940',
    tty: '301-251-4850',
    email: 'gilchristcenter@montgomerycountymd.gov',
    address: '11002 Veirs Mill Rd, Suite 506, Wheaton, MD 20902',
    hours: 'Phone line: Mon–Fri, 9:00 AM – 5:00 PM. Office hours vary by location.',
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
        description: 'Free legal clinics in Wheaton and Gaithersburg, run by the Montgomery Bar Foundation. Call 240-777-4940 to ask about dates.',
        actionLabel: 'Request legal clinic schedule',
        mc311Topic: 'General County Question',
      },
      {
        title: 'English (ESOL) & Citizenship Classes',
        description: 'In-person and online classes in Wheaton, Gaithersburg, and East County.',
        actionLabel: 'Ask about ESOL registration',
        mc311Topic: 'General County Question',
      },
    ],
    locations: [
      {
        name: 'Wheaton Main Office',
        address: 'Westfield South Building, 11002 Veirs Mill Rd, Suite 506, Wheaton, MD 20902 · 240-777-4941',
        hours: 'Mon–Thu, 9:00 AM – 5:00 PM',
        accessibility: 'Wheelchair-accessible entrances and parking · Near Wheaton Metro',
      },
      {
        name: 'Gaithersburg Office',
        address: 'Gaithersburg Library (2nd Floor), 18330 Montgomery Village Ave, Gaithersburg, MD 20879 · 240-777-4960',
        hours: 'Tue and Thu, 3:00 – 8:00 PM · Wed and Fri, 10:00 AM – 3:00 PM',
        accessibility: 'Wheelchair-accessible parking',
      },
      {
        name: 'East County Office',
        address: '3300 Briggs Chaney Road, Silver Spring, MD 20904 · 240-777-8406',
        hours: 'Tue, 9:00 AM – 5:00 PM · Thu, 9:00 AM – 1:00 PM',
        accessibility: 'Accessible parking',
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
