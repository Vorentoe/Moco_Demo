import { mc311ArticleUrl } from './mc311Topics.ts';
import { oldSiteUrl } from './oldSiteLinks.ts';
import type { GuidePage, PageLink } from './residentPages.ts';

/** Guides for streets, homes and dealing with businesses. RESIDENT_GUIDES in residentGuides.ts includes them. */
const MC311_PHONE = '240-777-0311';
const CHECKED_ON = '2026-12-23';
const ROADS_HUB = { label: 'Transportation', to: '#transit' };
const HOUSING_HUB = { label: 'Housing', to: '#housing' };
const CALL_311: PageLink = { label: 'Call 311', url: 'tel:311' };
const REPORT_STREET: PageLink = { label: 'Report a street or neighborhood problem', url: '/roads/report-a-problem' };
const TENANT_RIGHTS: PageLink = { label: 'Tenant rights and landlord disputes', url: '/housing/tenant-rights' };
const LIGHTS: PageLink = { label: 'Streetlights, traffic signals and signs', url: '/roads/lights-signals-signs' };
const STATE_REQUEST: PageLink = {
  label: 'Report a problem on a state road',
  url: 'https://roads.maryland.gov/mdotsha/pages/index.aspx?pageid=519',
};
const PERMIT_COMPLAINT_URL = 'https://permittingservices.montgomerycountymd.gov/DPS/online/eComplaint.aspx';

export const NEIGHBORHOOD_GUIDES: GuidePage[] = [
  {
    kind: 'guide',
    path: '/roads/snow',
    hub: ROADS_HUB,
    title: 'Snow plowing and sidewalks',
    summary: 'Find out who plows your street, how long it takes and what you must clear yourself.',
    searchTerms: 'snow plow ice icy salt shovel shoveling sidewalk winter storm blizzard missed street mailbox snow emergency route',
    notice: 'Call 911 only if someone’s life is in danger. For other help in a storm, call 311 or the police non-emergency line at 301-279-8000.',
    who: 'Anyone who lives on or uses a county road. The state clears numbered roads, such as Rockville Pike. Cities, towns and homeowners associations clear their own streets.',
    steps: [
      { title: 'Look up your street', text: 'See who plows it and whether it is done.' },
      { title: 'Wait for the plows to finish', text: 'The county cannot take reports of missed streets until neighborhood plowing is complete.' },
      { title: 'Report a missed street', text: 'Do this if your street is marked as done but was not plowed. You can report an icy street at any time.' },
    ],
    sections: [
      {
        title: 'What gets plowed first',
        text: [
          'Plowing starts when there are 3 inches of snow. Emergency routes and main roads come first. Neighborhood streets are plowed after the snow stops.',
          'Crews make neighborhood streets passable. They do not clear them to bare pavement.',
        ],
      },
      {
        title: 'How long it takes after the snow stops',
        facts: [
          ['1 to 3 inches', '16 hours'],
          ['4 to 6 inches', '24 hours'],
          ['7 to 10 inches', '36 hours'],
          ['11 to 15 inches', '48 hours'],
          ['16 to 24 inches', '60 hours'],
          ['25 inches or more', '96 hours'],
        ],
      },
      {
        title: 'Clear your sidewalk within 24 hours',
        text: ['The law says you must clear the sidewalks next to property you own, lease or manage within 24 hours after the snow or ice stops. The fine is $50.'],
        items: [
          'Make a path wide enough for a wheelchair.',
          'On a corner lot, clear both sides.',
          'If a plow pushes snow back, clear it again within 24 hours.',
          'If you live in an apartment building, you do not have to clear shared walkways.',
          'Cities and towns can have different rules. Ask yours.',
          'To report a sidewalk that is not cleared, call 311 with the exact address.',
        ],
      },
      {
        title: 'Parking in a snow emergency',
        items: [
          'Do not park on streets with red and white “Snow Emergency Route” signs. Your car can be towed.',
          'County garages are free until the emergency ends.',
          'To drive on these routes, you need snow tires or chains.',
        ],
      },
      {
        title: 'If a plow damages something',
        text: [
          'The county replaces a mailbox only if the plow itself hit it, and only with a standard one. It does not pay for plants or landscaping along the road.',
          'For other property, the county looks into each case.',
        ],
        links: [
          { label: 'Report damage from a snow plow', url: mc311ArticleUrl('1-27LDDO') },
          { label: 'Report a damaged mailbox', url: mc311ArticleUrl('1-27LD88') },
        ],
      },
    ],
    goodToKnow: [
      'Park in your driveway if you can, so plows have room.',
      'Shovel the end of your driveway after the plow has passed. Facing the street, put the snow on your right.',
      'Keep fire hydrants clear.',
    ],
    cost: 'Free.',
    action: { label: 'Look up your street', url: oldSiteUrl('snowStatus') },
    links: [
      { label: 'Report a missed street', url: mc311ArticleUrl('1-7B67OG') },
      { label: 'Report an icy street', url: mc311ArticleUrl('1-27LDFZ') },
      STATE_REQUEST,
      { label: 'Sign up for emergency alerts', url: '/alerts/sign-up' },
    ],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('snowRemoval'),
    checkedOn: CHECKED_ON,
    departmentId: 'dot',
    replaces: ['/department-transportation/services/montgomery-countys-winter-storm-information-portal/estimated-time-clear-snow'],
  },
  {
    kind: 'guide',
    path: '/roads/trees',
    hub: ROADS_HUB,
    title: 'Street trees',
    summary: 'Ask the county to check, prune, remove or plant a tree along a county road.',
    searchTerms: 'tree limb branch fallen dead tree prune trim remove stump plant arborist emerald ash borer free tree',
    notice: 'If a tree or limb is blocking a road or is a danger, call 911. Stay away from wires.',
    who: 'Anyone can ask about a tree along a county road. The county does not remove trees on private property.',
    need: [
      'The street address closest to the tree, and where the tree stands.',
      'What is wrong with it.',
    ],
    steps: [
      { title: 'Send your request', text: 'Go online or call 311.' },
      { title: 'Wait for the inspection', text: 'A county tree expert usually comes in 4 to 6 weeks and leaves a notice on your door.' },
      { title: 'Work is done by priority', text: 'Trees that are the most dangerous come first.' },
    ],
    sections: [
      {
        title: 'Is it a county tree?',
        text: ['The county looks after trees in the strip of public land along its roads. That strip can reach several feet into a front yard, past the sidewalk or curb. If you are not sure, ask.'],
      },
      {
        title: 'How long it can take',
        facts: [
          ['Fallen tree or limb', 'A reply within 2 business days.'],
          ['Removing a tree', '15 to 18 months.'],
          ['Removing a stump', '6 years or more.'],
          ['Planting a tree', 'A reply within 260 business days, about 1 year.'],
        ],
        links: [
          { label: 'Report a fallen tree or limb', url: mc311ArticleUrl('1-27LDL1') },
          { label: 'Report a broken or hanging limb', url: mc311ArticleUrl('1-1TTLBT') },
          { label: 'Ask for a stump to be removed', url: mc311ArticleUrl('1-5Z6AR4') },
        ],
      },
      {
        title: 'Get a free tree',
        items: [
          'Along the road: you must ask for a new tree, even when the county removed the old one. Planting is usually in late fall and early spring.',
          'On your own land: apply to Tree Montgomery.',
        ],
        links: [
          { label: 'Ask the county to plant a tree', url: mc311ArticleUrl('1-6M6C9D') },
          { label: 'Apply to Tree Montgomery', url: 'https://treemontgomery.org/request-a-tree/' },
        ],
      },
      {
        title: 'Trees someone else looks after',
        facts: [
          ['Tree on a numbered state road', 'Call the State Highway Administration at 301-513-7300.'],
          ['Tree in a park', 'Call Montgomery Parks at 301-495-2595.'],
          ['Tree touching power lines', 'Call your power company. For Pepco, call 877-737-2662.'],
        ],
      },
    ],
    goodToKnow: [
      'You need state and county permits before you do any work that affects a county tree.',
      'If a private tree falls across a road, crews cut it up and leave the wood for the owner to remove.',
    ],
    cost: 'Free.',
    action: { label: 'Ask the county to check a tree', url: mc311ArticleUrl('1-4WZ8HR') },
    links: [
      { label: 'Check on a tree request', url: mc311ArticleUrl('1-4WZ8EW') },
      { label: 'Report illegal work on a county tree', url: PERMIT_COMPLAINT_URL },
    ],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('streetTrees'),
    checkedOn: CHECKED_ON,
    departmentId: 'dot',
    replaces: ['/request-county-plant-tree', '/request-inspect-remove-prune-county-tree', '/tree-limb-fallen-ground-non-emergency'],
  },
  {
    kind: 'guide',
    path: '/roads/lights-signals-signs',
    hub: ROADS_HUB,
    title: 'Streetlights, traffic signals and signs',
    summary: 'Find out who fixes a light, signal or sign, and how to ask for a new one.',
    searchTerms: 'street light out lamp pole dark traffic light broken signal timing crosswalk button stop sign missing road marking new streetlight',
    notice: 'If a pole is on the ground or leaning, call 311. If you see a sparking wire, call 911.',
    who: 'Anyone can report a problem. You do not have to give your name for a streetlight.',
    need: [
      'The address or nearest corner.',
      'For a streetlight: the pole number, if you can see it. It is 5 to 8 feet above the ground.',
    ],
    steps: [
      { title: 'Check who owns it', text: 'See the list below. The county, the state and the power companies each fix their own.' },
      { title: 'Report it', text: 'For a county streetlight, pick the light on the county map. For a signal or sign, use the forms below or call 311.' },
    ],
    sections: [
      {
        title: 'Who fixes streetlights',
        facts: [
          ['Metal or fiberglass pole', 'The county. Use the map or call 311.'],
          ['Wooden pole', 'The power company. Pepco: 877-737-2662. Potomac Edison: 888-544-4877. BGE: 877-778-2222.'],
          ['Numbered state road or highway', 'The state. Call 800-749-0737.'],
        ],
        links: [{ label: 'Report a light that is not on the map', url: 'https://www2.montgomerycountymd.gov/dot-streetlight/OutageForm.aspx' }],
      },
      {
        title: 'Traffic signals',
        text: ['The county watches signals on county and state roads. In Rockville, Gaithersburg or Takoma Park, call the city.'],
        links: [
          { label: 'Report a signal problem', url: mc311ArticleUrl('1-1Z3R6L') },
          { label: 'Report a broken crosswalk signal', url: mc311ArticleUrl('1-CFDVF') },
        ],
      },
      {
        title: 'Signs and road markings',
        text: ['The county replaces signs on county roads. For a state road, call 301-513-7300. For a private road, ask the homeowners association.'],
        links: [
          { label: 'Report a damaged or missing sign', url: mc311ArticleUrl('1-23RPW9') },
          { label: 'Ask for road lines to be repainted', url: mc311ArticleUrl('1-4WZ8EV') },
        ],
      },
      {
        title: 'Ask for something new',
        facts: [
          ['New streetlight', 'Two-thirds of the residents next to the area must sign a petition. The county says no if the lighting already meets its standards. Email streetlights@montgomerycountymd.gov for the form.'],
          ['Signal with sound for people who are blind or have low vision', 'Call 311.'],
          ['New sign, signal or crosswalk', 'Ask for a traffic study.'],
        ],
        links: [{ label: 'Speeding and traffic safety', url: '/roads/speeding' }],
      },
    ],
    goodToKnow: ['A red X taped on a streetlight pole means the power is out and the county has asked the power company to fix it.'],
    time: 'About 1 week for most streetlights. If the power is out underground, it takes about 30 days more, and sometimes longer.',
    cost: 'Free.',
    action: { label: 'Report a streetlight on the map', url: 'https://www2.montgomerycountymd.gov/dot-streetlight/' },
    links: [REPORT_STREET, STATE_REQUEST],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('streetlights'),
    checkedOn: CHECKED_ON,
    departmentId: 'dot',
    replaces: ['/report-streetlight-outage-malfunctioning', '/replace-damaged-missing-street-sign', '/traffic-signal-timing-other-issues'],
  },
  {
    kind: 'guide',
    path: '/roads/speeding',
    hub: ROADS_HUB,
    title: 'Speeding and traffic safety',
    summary: 'Ask for a traffic study, speed humps or a speed camera on your street.',
    searchTerms: 'speeding cars fast speed bump speed hump traffic calming traffic study stop sign crosswalk speed camera dangerous intersection',
    notice: 'In an emergency, call 911. For speeding that is happening now, call the police at 301-279-8000.',
    who: 'People who live on or use a county road. For a numbered state road, call the State Highway Administration at 301-513-7300.',
    steps: [
      { title: 'Describe the problem', text: 'Give the street, the nearest corner and the time of day it happens.' },
      { title: 'Ask for a traffic study', text: 'Go online or call 311.' },
      { title: 'Talk with a traffic engineer', text: 'Someone contacts you within 7 business days to discuss the problem and what can be done.' },
    ],
    sections: [
      {
        title: 'Can your street get speed humps?',
        text: ['It must meet all of these rules:'],
        items: [
          'One travel lane in each direction.',
          'A speed limit of 30 miles per hour or less.',
          'At least 1,000 feet long, with no stop sign, yield sign or signal in between.',
          'The county measures speeds above the limit.',
        ],
      },
      {
        title: 'How to ask for speed humps',
        items: [
          'The request must come from the president of your community association. If there is no association, neighbors can form a traffic committee, and its chairperson asks.',
          'Email TrafficOps@montgomerycountymd.gov with the part of the street, the time of day when cars go fastest, and the name, address, phone and email of one contact person.',
          'The county studies the street. If it meets the rules, the county draws a plan.',
          'Your group holds a public meeting and collects signatures.',
          'At least half of the homes facing that part of the street must respond, and 70% of those must agree. Some nearby homes may also be asked.',
          'If the request fails, you must wait 2 years to ask again.',
        ],
      },
      {
        title: 'Suggest a speed camera',
        text: ['State law allows them only in school zones and on residential roads with a speed limit of 35 miles per hour or less. The police review each suggestion.'],
        links: [{ label: 'Email the speed camera program', url: 'mailto:ATEU.manager@montgomerycountymd.gov' }],
      },
    ],
    goodToKnow: ['The county does not put up “Children at Play” signs. It posts warning signs near schools, parks and playgrounds instead.'],
    cost: 'Free.',
    action: { label: 'Ask for a traffic study', url: mc311ArticleUrl('1-8RTIV6') },
    links: [LIGHTS, STATE_REQUEST],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('speedHumps'),
    checkedOn: CHECKED_ON,
    departmentId: 'dot',
    replaces: ['/traffic-study'],
  },
  {
    kind: 'guide',
    path: '/housing/report-a-problem',
    hub: HOUSING_HUB,
    title: 'Report a housing problem',
    summary: 'Ask for an inspection if a home or building is unsafe, has no heat or water, or needs repairs.',
    searchTerms: 'code enforcement housing inspection no heat no hot water mold mice roaches pests leak landlord repair overcrowding vacant house tall grass weeds trash yard',
    who: 'Anyone can report a rental home, the outside of a home or business, shared areas of a condo, or an empty property.',
    need: [
      'The exact street address, with the apartment number.',
      'What is wrong and where, such as the kitchen or the hallway.',
      'Your name and phone number, so the inspector can reach you.',
    ],
    steps: [
      { title: 'Report it', text: 'Go online or call 311.' },
      { title: 'Let the inspector in', text: 'Inspections are usually within 5 business days. Urgent problems may be faster.' },
      { title: 'Follow your case', text: 'Search by address to see its status. A case can take many weeks, or longer if it goes to court.' },
    ],
    sections: [
      {
        title: 'What you can report',
        items: [
          'Unsafe conditions or damage to the building.',
          'No heat, water or electricity.',
          'Insects, mice or rats.',
          'Mold or damp.',
          'Repairs that are not done.',
          'Too many people living in a home.',
          'Tall grass and weeds.',
        ],
        links: [{ label: 'Report tall grass', url: mc311ArticleUrl('1-3G15LW') }],
      },
      {
        title: 'Keep your name private',
        text: ['Write that you want to be anonymous in the “Brief Description” box, or say so on the phone. The county will not give your name to anyone outside the county government.'],
      },
      {
        title: 'If you live in a city',
        facts: [
          ['Rockville or Gaithersburg', 'Contact the city. The county cannot inspect there.'],
          ['Takoma Park', 'The county inspects rental homes. The city handles businesses and homes where the owner lives.'],
        ],
      },
    ],
    goodToKnow: [
      'The county does not inspect assisted living homes, or buildings run by religious groups or the military.',
      'For problems with rent, a deposit or a lease, file a landlord-tenant complaint instead.',
    ],
    cost: 'Free.',
    action: { label: 'Report a housing problem', url: mc311ArticleUrl('1-3G15PN') },
    links: [{ label: 'Check the status of a complaint', url: 'https://apps.montgomerycountymd.gov/dhca-eproperty' }, TENANT_RIGHTS],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('housingCode'),
    checkedOn: CHECKED_ON,
    departmentId: 'dhca',
    replaces: ['/housing-complaints'],
  },
  {
    kind: 'guide',
    path: '/housing/affordable-homes',
    hub: HOUSING_HUB,
    title: 'Affordable homes to rent or buy',
    summary: 'Rent or buy a lower-cost home through the county’s Moderately Priced Dwelling Unit (MPDU) program.',
    searchTerms: 'mpdu affordable housing apartment low income first time home buyer lottery drawing hoc voucher section 8 cheap rent',
    who: 'People with a moderate income who have not owned a home in the past 5 years. This applies to everyone in your household. You do not have to live in the county to apply to buy.',
    steps: [
      { title: 'Check the income limits', text: 'Count all income before taxes, including benefits and support payments.' },
      { title: 'To rent, contact the building', text: 'Each apartment building takes its own applications and checks your income and credit. The county has no waiting list.' },
      { title: 'To buy, take 3 free online classes', text: 'Email MPDU@GWUL.org for the sign-up form. Take them in order: orientation, first-time homebuyer class, then the application tutorial.' },
      { title: 'Apply for a certificate to buy', text: 'You need a lender’s letter for a loan of at least $150,000. Review takes 30 days after you send every document.' },
      { title: 'Enter drawings for homes', text: 'Buyers are picked at random. You get points for living or working in the county, and for each year you wait, up to 3.' },
    ],
    sections: [
      {
        title: 'Most your household can earn in a year',
        text: ['The first amount is to rent in a building with fewer than 5 floors. The second is to rent in a taller building, or to buy. Limits started May 1, 2026, and change each year.'],
        facts: [
          ['1 person', '$75,500 · $81,500'],
          ['2 people', '$86,500 · $93,000'],
          ['3 people', '$97,000 · $104,500'],
          ['4 people', '$108,000 · $116,500'],
          ['5 people', '$116,500 · $125,500'],
          ['6 people', '$125,000 · $135,000'],
        ],
      },
      {
        title: 'Least your household can earn',
        facts: [
          ['To rent', 'Each building sets its own. Ask before you apply.'],
          ['To buy', '$40,000 a year.'],
        ],
      },
      {
        title: 'If you rent',
        items: [
          'If you do not move in, the building must return any part of the application fee above $25.',
          'You cannot rent through the program if you have ever owned an MPDU home.',
          'You can use a housing voucher or other rent help.',
          'You must live in the home and cannot rent it to someone else.',
          'You must prove your income again every year.',
          'Rent can go up only once in 12 months, by no more than the county’s guideline, with 90 days’ notice.',
        ],
      },
      {
        title: 'If you buy',
        items: [
          'Most homes are townhouses and condos with 1 to 3 bedrooms.',
          'You must live in the home, and you cannot buy another home, while the rules apply. That is usually 30 years.',
          'During that time, you can sell only through the program, at a price the county sets.',
          'Your certificate lasts 1 year. Renew it on time to keep your points.',
        ],
        links: [
          { label: 'See homes for sale', url: 'https://apps.montgomerycountymd.gov/DHCA-MPDU/DevelopmentOffering/List' },
          { label: 'Check your certificate', url: 'https://apps.montgomerycountymd.gov/DHCA-MPDU/Participant/Login' },
        ],
      },
      {
        title: 'If your income is lower',
        text: ['The Housing Opportunities Commission runs housing vouchers and other homes for people with low incomes. Call 240-627-9400. If you need a place to stay now, call 240-777-4000 at any hour.'],
        links: [{ label: 'Housing Opportunities Commission', url: 'https://www.hocmc.org/' }],
      },
    ],
    cost: 'Classes and the application to buy are free. Apartment buildings can charge an application fee.',
    action: { label: 'See apartments available now', url: oldSiteUrl('affordableHomeListings') },
    links: [{ label: 'Rent help and eviction', url: '/housing/rent-help' }, TENANT_RIGHTS],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('affordableHomes'),
    checkedOn: CHECKED_ON,
    departmentId: 'dhca',
  },
  {
    kind: 'guide',
    path: '/safety/consumer-complaints',
    title: 'Complaints about a business',
    summary: 'Get free help when a business will not fix a problem, and check a business before you pay.',
    searchTerms: 'consumer protection complaint scam fraud ripped off refund contractor home improvement car repair towing store dishonest business immigration scam notario',
    who: 'Consumers in Montgomery County. If you are not sure the office can help, call first.',
    need: [
      'The name and address of the business.',
      'What happened, and what you want done about it.',
      'Copies of receipts, contracts, ads and messages.',
    ],
    steps: [
      { title: 'Talk to the business', text: 'Ask for the manager or owner, and give them a chance to fix it.' },
      { title: 'File a complaint', text: 'File online. Cover private details, such as your Social Security and bank account numbers, because complaints are public.' },
      { title: 'Work with your investigator', text: 'You get a letter with their contact information. They send your complaint to the business and try to reach an agreement.' },
    ],
    sections: [
      {
        title: 'Before you hire a home contractor',
        items: [
          'Check that they have a Maryland Home Improvement Commission license.',
          'Get 2 or 3 written estimates.',
          'Read the whole contract before you sign. Do not count on promises that are not in it.',
          'The contractor should get the permits. If they do not, you could be fined.',
        ],
        links: [
          { label: 'Check a contractor’s license', url: 'https://labor.maryland.gov/license/mhic/mhiccon.shtml' },
          { label: 'Search complaints about a business', url: 'https://www2.montgomerycountymd.gov/ocpmerchant/default.aspx' },
        ],
      },
      {
        title: 'Immigration scams',
        text: ['Watch out for anyone who:'],
        items: [
          'Promises how your case will end.',
          'Asks for a large payment before doing any work.',
          'Wants gift cards, cryptocurrency or payment by app right away.',
          'Will not give you a receipt or a written agreement.',
          'Keeps your passport or other original documents.',
        ],
        links: [
          { label: 'Report an immigration scam without giving your name', url: 'https://montgomerycountymd.seamlessdocs.com/ng/fa/4gy8dounuzip' },
          { label: 'Find legal help you can trust', url: '/immigrants' },
        ],
      },
      {
        title: 'Visit or write',
        facts: [
          ['Address', '100 Maryland Avenue, Suite 3600, Rockville, MD 20850'],
          ['Hours', 'Monday to Friday, 8:30 AM to 4 PM. You can walk in.'],
          ['Email', 'ConsumerProtection@montgomerycountymd.gov'],
        ],
      },
    ],
    goodToKnow: [
      'The office cannot recommend a business, but you can search complaints from the last 3 years.',
      'It cannot act on rude service. For discrimination, call 311 to find the right office.',
    ],
    time: 'The goal is 45 business days.',
    cost: 'Free.',
    action: { label: 'File a complaint', url: 'https://apps.montgomerycountymd.gov/CALMSpublic/ocpintakeform.aspx?mode=add' },
    links: [CALL_311],
    phone: '240-777-3636',
    sourceUrl: oldSiteUrl('consumerComplaints'),
    checkedOn: CHECKED_ON,
    departmentId: 'ocp',
    replaces: ['/office-consumer-protection/file-consumer-complaint'],
  },
];
