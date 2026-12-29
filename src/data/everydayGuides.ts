import { oldSiteUrl } from './oldSiteLinks.ts';
import type { GuidePage } from './residentPages.ts';

/** Guides for everyday services. RESIDENT_GUIDES in residentGuides.ts includes them. */
const MC311_PHONE = '240-777-0311';
const CHECKED_ON = '2026-12-23';
const PICKUP_DAY = { label: 'Find your pickup day', url: '/#schedule' };
const RECYCLING = { label: 'Trash and recycling at home', url: '/trash/recycling' };
const BULK_PICKUP = { label: 'Bulk trash and scrap metal pickup', url: '/trash/bulk-pickup' };
const HOLIDAYS = { label: 'Holiday schedule', url: '/holidays' };
const LOOK_UP_ITEM = {
  label: 'Look up how to get rid of an item',
  url: 'https://apps.montgomerycountymd.gov/DepHowDoI/search.aspx',
};

export const EVERYDAY_GUIDES: GuidePage[] = [
  {
    kind: 'guide',
    path: '/trash/recycling',
    title: 'Trash and recycling at home',
    summary: 'See what goes in each bin, when to set it out and what to do if a pickup is missed.',
    searchTerms: 'garbage blue bin paper cart cardboard glass plastic batteries electronics yard trim leaves missed collection new bin',
    who: 'Homes with county pickup. If you live in a city or town, or pay a private company, ask them for their rules.',
    steps: [
      { title: 'Check your pickup day', text: 'Search by street address. It also shows if the county collects your trash.' },
      { title: 'Sort your items', text: 'Keep bottles and cans, paper, yard trim and trash apart.' },
      { title: 'Set everything out by 7 AM', text: 'Put it within 10 feet of the curb, no more than 1 day early. Trucks may come until 9 PM.' },
      { title: 'Bring containers back', text: 'Take them in within 24 hours after pickup.' },
    ],
    sections: [
      {
        title: 'What goes where',
        facts: [
          ['Blue bin', 'Glass bottles and jars, cans, foil, and plastic bottles, tubs and lids.'],
          ['Paper cart', 'Clean paper and cardboard. You can also use a paper bag or a cardboard box, or tie it in a bundle.'],
          ['Yard trim', 'Leaves, grass and brush. A different truck may collect it at another time of day.'],
          ['Trash', 'Use your own cans with tight lids. Each can holds 45 gallons or less and weighs 45 pounds or less.'],
          ['Electronics and batteries', 'Never put them in a bin or the trash, because they can start a fire. Call 311 to schedule a pickup.'],
        ],
        links: [LOOK_UP_ITEM],
      },
      {
        title: 'Keep out of the blue bin',
        items: [
          'Plastic bags, bubble wrap and plastic wrap.',
          'Foam packaging.',
          'Medical items.',
          'Containers that held toxic products.',
        ],
      },
      {
        title: 'If your pickup was missed',
        text: ['Call 311 by 7 PM, no later than 2 business days after your collection day. Leave your items at the curb.'],
      },
      {
        title: 'If you live in an apartment or condo',
        text: ['Ask your property manager what is collected and where to put it.'],
      },
      {
        title: 'If you are moving',
        items: [
          'Moving into an existing home with county pickup: just set your items out.',
          'Moving into a newly built home: call 311 to say you have moved in.',
          'Moving out: leave the recycling bins and cart for the next residents.',
        ],
      },
    ],
    goodToKnow: [
      'If snow or a storm stops pickup, leave your items out. Trucks come as soon as it is safe.',
      '5 or more bags or cans of trash counts as a bulk pickup, which you must schedule.',
    ],
    cost: 'Included in the Solid Waste Charge on your property tax bill.',
    action: PICKUP_DAY,
    links: [
      BULK_PICKUP,
      HOLIDAYS,
      { label: 'Order a recycling bin or cart', url: 'https://apps.montgomerycountymd.gov/depwebstore/items.aspx?subcatalog_id=11' },
    ],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('recycleAtHome'),
    checkedOn: CHECKED_ON,
    departmentId: 'dep',
  },
  {
    kind: 'guide',
    path: '/trash/bulk-pickup',
    hub: { label: 'Trash and recycling at home', to: '#/trash/recycling' },
    title: 'Bulk trash and scrap metal pickup',
    summary: 'Schedule a pickup for furniture, mattresses, appliances and other large items.',
    searchTerms: 'couch sofa mattress refrigerator washer dryer appliance furniture junk large items haul away',
    who: 'Bulk trash: homes with county trash pickup. Scrap metal: homes with county recycling pickup. If you use a private company or live in a city or town, ask them.',
    steps: [
      { title: 'List your items', text: 'Put metal items on one list and everything else on another.' },
      { title: 'Schedule the pickup', text: 'Go online by 11:59 PM the day before your collection day, or call 311 by 7 PM the business day before. After that, pickup is the next week.' },
      { title: 'Set items out by 7 AM', text: 'Keep bulk trash, scrap metal, recycling and yard trim in separate piles.' },
    ],
    sections: [
      {
        title: 'Bulk trash',
        text: ['You get 5 pickups each calendar year.'],
        items: [
          'Furniture that is not metal.',
          'Mattresses and box springs.',
          'Rugs and carpet, rolled and tied.',
          'Mirrors and glass table tops, covered with newspaper and taped.',
          'Tubs, sinks and toilets that are not metal.',
          'A single item from a small home repair, such as a wood door.',
          '5 or more bags or cans of trash.',
        ],
      },
      {
        title: 'Scrap metal',
        text: ['There is no yearly limit. Items must be more than half metal and up to 8 feet long.'],
        items: [
          'Large appliances, such as refrigerators, stoves, washers and dryers.',
          'Grills, bicycles, metal furniture and exercise machines.',
          'Push lawnmowers with the gas, oil and battery removed. Take riding mowers to the Transfer Station.',
          'Metal sheds and swing sets, taken apart.',
        ],
      },
      {
        title: 'Before you set it out',
        items: [
          'Take very large items apart. One side must be less than 4 feet wide.',
          'Empty refrigerators and freezers. Remove the doors or fasten them shut.',
        ],
      },
      {
        title: 'What the county will not pick up',
        items: [
          'Waste from major building or remodeling work, such as bricks, concrete, lumber and drywall.',
          'Propane tanks and paint.',
          'Car parts, except metal tire rims.',
        ],
        links: [LOOK_UP_ITEM],
      },
      {
        title: 'Take it yourself',
        text: ['The Shady Grove Transfer Station takes trash loads under 500 pounds free. Bring proof that you live in the county.'],
        facts: [
          ['Address', '16101 Frederick Road, Derwood, MD 20855'],
          ['Hours', 'Monday to Saturday, 7 AM to 5 PM. Sunday, 9 AM to 5 PM, at 16055 Shady Grove Road only.'],
        ],
      },
    ],
    goodToKnow: ['To change or cancel, call 311 by 7 PM the business day before your collection day. You cannot do it online.'],
    cost: 'No extra charge with county pickup.',
    action: {
      label: 'Schedule a pickup',
      url: 'https://www3.montgomerycountymd.gov/311/SolutionView.aspx?SolutionId=1-17LFVN',
    },
    links: [PICKUP_DAY, HOLIDAYS],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('bulkPickup'),
    checkedOn: CHECKED_ON,
    departmentId: 'dep',
    replaces: ['/bulk-trash-pick-request'],
  },
  {
    kind: 'guide',
    path: '/taxes/property-tax',
    title: 'Property tax: pay, credits and appeals',
    summary: 'See when your bill is due, how to pay it and which credits could lower it.',
    searchTerms: 'real estate tax bill due date installment homestead credit homeowners credit senior veteran assessment appeal SDAT escrow treasury',
    who: 'Anyone who owns property in the county. Some renters can get a state tax credit.',
    steps: [
      { title: 'Find your bill', text: 'Bills are mailed in July and are online by July 1. You must pay even if the bill does not reach you.' },
      { title: 'Check who pays', text: 'If your mortgage company pays your taxes, it gets the main bill. Revised and supplemental bills go only to you, so send them on.' },
      { title: 'Pay by the due date', text: 'The county must have your payment by that day. A postmark does not count.' },
    ],
    sections: [
      {
        title: 'When it is due',
        facts: [
          ['Yearly bill', 'September 30'],
          ['Twice a year, first payment', 'September 30'],
          ['Twice a year, second payment', 'December 31. You will not get a second bill.'],
          ['Revised or supplemental bill', '30 days after it is issued'],
        ],
      },
      {
        title: 'Ways to pay',
        facts: [
          ['Online', 'Free by electronic check. Cards have a 2.3% fee.'],
          ['By phone', 'Call 240-777-8898. Free by electronic check. Credit cards have a 2.45% fee.'],
          ['By mail', 'Send a check and your coupon to Montgomery County, MD, PO Box 5561, Binghamton, NY 13902-5561. Allow 5 to 7 business days.'],
          ['In person', 'Treasury, 27 Courthouse Square, Suite 200, Rockville, 20850. Monday to Friday, 8 AM to 4:30 PM. Money orders are not accepted.'],
        ],
      },
      {
        title: 'Credits that can lower your bill',
        facts: [
          ['Homestead Tax Credit', 'Limits how much your taxable value can rise each year on the home you live in. Apply once.'],
          ['Homeowners’ Property Tax Credit', 'For lower incomes. Apply to the state by October 1. The same form covers the county supplement, for household income up to $76,620, and the senior credit for people 65 and older.'],
          ['Age 65 and older', 'A 20% county tax credit for 7 years if you have owned and lived in your home for at least 40 years, or are retired from the military. Limits on home value apply. Apply by April 1.'],
          ['Disabled veterans', 'A 25% or 50% county tax credit for a service-connected disability of 50% or more. The 2026 deadline was April 1.'],
          ['Tax deferral for seniors', 'Lets some homeowners 65 and older delay part of the county tax, with no interest. Household income must be $80,000 or less.'],
          ['Renters', 'The state credit is up to $1,000 for renters who qualify. The county adds 50% of that amount. Apply once, to the state.'],
        ],
        links: [
          { label: 'Apply for the Homestead Tax Credit', url: 'https://dat.maryland.gov/housing-affordability/tax-credits/homestead-tax-credit' },
          { label: 'Apply for the Homeowners’ Property Tax Credit', url: 'https://dat.maryland.gov/housing-affordability/tax-credits/homeowners-property-tax-credit' },
          { label: 'Apply for the Renters’ Tax Credit', url: 'https://dat.maryland.gov/housing-affordability/tax-credits/renters-tax-credit' },
        ],
      },
      {
        title: 'If you think your home’s value is wrong',
        text: [
          'The state, not the county, sets the value of your home every three years. To ask about it or appeal, call the State Department of Assessments and Taxation at 240-314-4510.',
          'Pay your bill on time even if you appeal. If you win, you get the difference back.',
        ],
      },
    ],
    goodToKnow: [
      'Interest and penalties start the day after the due date.',
      'If the bill stays unpaid, the county can sell a tax lien on your property in June.',
      'The county ended its income tax offset credit in 2026. It was $692 on 2025 bills.',
      'For forms for the county credits, call 311.',
    ],
    cost: 'Free by electronic check. Card payments have a fee.',
    action: {
      label: 'View or pay your tax bill',
      url: 'https://apps.montgomerycountymd.gov/realpropertytax/default.aspx',
    },
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('propertyTax'),
    checkedOn: CHECKED_ON,
    departmentId: 'finance',
  },
  {
    kind: 'guide',
    path: '/pets',
    title: 'Pets and animals',
    summary: 'License or adopt a pet, find a lost one, or report an animal problem.',
    searchTerms: 'dog cat license rabies vaccine shelter adoption lost found stray dead animal deer bite barking animal control MCASAC',
    notice: 'Call 911 for an animal attack happening now, an animal locked in a hot car, or an animal blocking traffic.',
    who: 'County residents. In Rockville or Gaithersburg, get pet licenses from your city.',
    sections: [
      {
        title: 'License your dog or cat',
        text: [
          'Dogs and cats over 4 months old must wear a county license tag and a rabies tag. The tag from your vet is not a license.',
          'You need a copy of the rabies certificate. The vaccine must be good for at least 60 more days.',
        ],
        facts: [
          ['Online or by mail', 'The license arrives in about 3 weeks.'],
          ['In person', 'Get it the same day at the Adoption Center. Leave your pet at home.'],
        ],
        links: [{ label: 'License a pet online', url: 'https://licensepet.com/montgomerycountymd' }],
      },
      {
        title: 'Vaccines',
        text: ['The county holds a low-cost clinic on Wednesdays, 9:30 AM to noon, by appointment only. The rabies vaccine is free when you buy a county license.'],
        links: [{ label: 'Book a vaccine appointment', url: 'https://MCASAC.as.me/?appointmentType=55875005' }],
      },
      {
        title: 'Lost or found a pet',
        items: [
          'File a lost or found report online, or call 240-773-5900.',
          'Lost: visit the Adoption Center often to look, and bring a photo. Tell your microchip company.',
          'Found: check for a tag and ask neighbors. The center or any vet can scan for a microchip.',
        ],
        links: [{ label: 'File or search lost and found reports', url: 'https://24petconnect.com/' }],
      },
      {
        title: 'Adopt a pet',
        text: ['You can adopt the same day. Arrive at least 1 hour before closing and bring a government photo ID.'],
        facts: [
          ['Dogs', '$75 to $150'],
          ['Cats', '$0 to $100'],
          ['Special needs dogs and cats', '$0'],
        ],
      },
      {
        title: 'Report a problem',
        facts: [
          ['Stray, sick, injured or neglected animal', 'Call 301-279-8000, at any hour.'],
          ['Animal bite', 'Wash the wound with soap and water, get medical care, and call 301-279-8000.'],
          ['Barking dog or other nuisance', 'Call 301-279-8000.'],
          ['Dead animal on a county road', 'Report it online or call 311. It is usually removed within 24 hours. The county picks up animals the size of a possum or larger.'],
          ['Injured wild animal', 'Call Second Chance Wildlife at 301-926-9453.'],
        ],
        links: [
          { label: 'Report a dead animal', url: 'https://www3.montgomerycountymd.gov/311/SolutionView.aspx?SolutionId=1-TG8QX' },
        ],
      },
      {
        title: 'Visit the Adoption Center',
        facts: [
          ['Address', '7315 Muncaster Mill Road, Derwood, MD 20855'],
          ['Hours', 'Monday, Tuesday, Thursday and Friday, noon to 7 PM. Saturday and Sunday, 11 AM to 5 PM. Closed Wednesday and county holidays.'],
        ],
      },
    ],
    cost: 'Depends on the service. Reporting a problem is free.',
    action: { label: 'Call 240-773-5900', url: 'tel:2407735900' },
    phone: '240-773-5900',
    sourceUrl: oldSiteUrl('animalServices'),
    checkedOn: CHECKED_ON,
    departmentId: 'mcasac',
  },
  {
    kind: 'guide',
    path: '/libraries',
    hub: { label: 'Parks, recreation and libraries', to: '#parks-rec' },
    title: 'Libraries: hours, cards and borrowing',
    summary: 'Find a branch, get a free library card and see what you can borrow.',
    searchTerms: 'library branch locations opening hours sunday card renew book ebook hotspot laptop meeting room MCPL',
    notice: 'The Brigadier General Charles E. McGee Library in Silver Spring closes for renovation on January 8, 2027.',
    who: 'Anyone can visit. Cards are free if you live, work or go to school in the county, or live elsewhere in Maryland, in Washington, D.C. or in nearby Northern Virginia.',
    need: [
      'Photo ID.',
      'Proof of address, such as a utility bill, lease or bank statement. A current driver’s license or state ID covers both.',
      'For a child: only the ID of the adult who comes along.',
    ],
    steps: [
      { title: 'Apply for a card', text: 'Apply online or at any branch.' },
      { title: 'Borrow', text: 'Take out up to 100 items. Return them to any branch.' },
      { title: 'Renew', text: 'Most items renew automatically up to 3 times, for 3 weeks each, unless you owe $25 or more.' },
    ],
    sections: [
      {
        title: 'If you do not have an ID or a fixed address',
        text: ['Ask for a Basic Access Account. You can borrow 3 items at a time and use computers, printing and e-books.'],
      },
      {
        title: 'Open every day',
        text: ['Monday to Thursday, 10 AM to 8 PM. Friday to Sunday, 10 AM to 6 PM.'],
        facts: [
          ['Connie Morella', '7400 Arlington Road, Bethesda 20814 · 240-777-0970'],
          ['Gaithersburg', '18330 Montgomery Village Avenue, Gaithersburg 20879 · 240-773-9490'],
          ['Germantown', '19840 Century Boulevard, Germantown 20874 · 240-777-0110'],
          ['Long Branch', '8800 Garland Avenue, Silver Spring 20901 · 240-777-0910'],
          ['McGee', '900 Wayne Avenue, Silver Spring 20910 · 240-773-9420'],
          ['Olney', '3500 Olney-Laytonsville Road, Olney 20832 · 240-773-9545'],
          ['Rockville Memorial', '21 Maryland Avenue, Rockville 20850 · 240-777-0140'],
          ['Wheaton', '11701 Georgia Avenue, Silver Spring 20902 · 240-777-0678'],
          ['White Oak', '11701 New Hampshire Avenue, Silver Spring 20904 · 240-773-9555'],
        ],
      },
      {
        title: 'Closed on Sunday',
        text: ['Monday to Thursday, 10 AM to 8 PM. Friday and Saturday, 10 AM to 6 PM.'],
        facts: [
          ['Aspen Hill', '4407 Aspen Hill Road, Rockville 20853 · 240-773-9410'],
          ['Chevy Chase', '8005 Connecticut Avenue, Chevy Chase 20815 · 240-773-9590'],
          ['Damascus', '9701 Main Street, Damascus 20872 · 240-773-9444'],
          ['Davis', '6400 Democracy Boulevard, Bethesda 20817 · 240-777-0922'],
          ['Kensington Park', '4201 Knowles Avenue, Kensington 20895 · 240-773-9515'],
          ['Little Falls', '5501 Massachusetts Avenue, Bethesda 20816 · 240-773-9520'],
          ['Marilyn J. Praisner', '14910 Old Columbia Pike, Burtonsville 20866 · 240-773-9460'],
          ['Potomac', '10101 Glenolden Drive, Potomac 20854 · 240-777-0690'],
          ['Quince Orchard', '15831 Quince Orchard Road, Gaithersburg 20878 · 240-777-0200'],
          ['Twinbrook', '202 Meadow Hall Drive, Rockville 20851 · 240-777-0240'],
        ],
      },
      {
        title: 'Other branches',
        facts: [
          ['Maggie Nightingale', '19633 Fisher Avenue, Poolesville, 20837. Monday, Wednesday, Friday and Saturday, 10 AM to 6 PM. Tuesday and Thursday, noon to 8 PM. Closed Sunday. Call 240-773-9550.'],
          ['Noyes Library for Young Children', 'Closed for renovation.'],
        ],
      },
      {
        title: 'More than books',
        items: [
          'E-books, audiobooks, music, movies and video games.',
          'Mobile hotspots for internet at home.',
          'Launchpad tablets for children.',
          'Thermal cameras and electricity meters, to find ways to save energy.',
        ],
      },
    ],
    goodToKnow: ['Regular cards must be renewed every 3 years. Bring your ID and proof of address to any branch.'],
    cost: 'Free. Cards cost $50 a year if you live outside the free area.',
    action: { label: 'Apply for a library card', url: 'https://mcpl.aspendiscovery.org/apply' },
    links: [
      { label: 'Search the catalog', url: 'https://mcpl.aspendiscovery.org/' },
      HOLIDAYS,
    ],
    phone: '240-777-0002',
    sourceUrl: oldSiteUrl('libraryLocations'),
    checkedOn: CHECKED_ON,
    departmentId: 'mcpl',
    replaces: ['/montgomery-county-public-libraries/library-locations'],
  },
  {
    kind: 'guide',
    path: '/alerts/sign-up',
    hub: { label: 'Alerts', to: '#alerts' },
    title: 'Sign up for emergency alerts',
    summary: 'Get free warnings from Alert Montgomery by text, email or phone call.',
    searchTerms: 'alert montgomery text message notification warning storm tornado power outage school closing everbridge register',
    who: 'Anyone who wants alerts about places in the county.',
    steps: [
      { title: 'Create an account', text: 'Enter your email or phone number. You will get a one-time code.' },
      { title: 'Add your phones and email', text: 'Put them in the order you want to be contacted.' },
      { title: 'Add your places', text: 'Enter your home, work or school address to get alerts about that area.' },
      { title: 'Choose your alerts', text: 'Pick only the schools you need. It is easy to select all of them by mistake.' },
    ],
    sections: [
      {
        title: 'What you can get alerts about',
        items: [
          'Severe weather.',
          'Government and school closings and delays.',
          'Power and water outages, and gas leaks.',
          'Major traffic problems and road closures.',
          'Public health emergencies.',
        ],
      },
      {
        title: 'Alerts your phone gets on its own',
        text: ['A loud tone with a message on your screen is a Wireless Emergency Alert. It is a separate system, and you do not sign up for it.'],
      },
    ],
    goodToKnow: [
      'Everyone with an account gets tornado warnings and other critical alerts, whatever they choose.',
      'If you cannot get into your account, call 311.',
    ],
    cost: 'Free. Your phone company may charge for texts and data.',
    action: { label: 'Sign up', url: 'https://public.everbridge.net/sign-up?orgId=1332612387832009' },
    links: [
      { label: 'Log in or change your alerts', url: 'https://member.everbridge.net/1332612387832009/login' },
      { label: 'See current alerts', url: '/alerts' },
    ],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('alertSignup'),
    checkedOn: CHECKED_ON,
    departmentId: 'oemhs',
    replaces: ['/office-emergency-management-homeland-security/get-emergency-alerts'],
  },
  {
    kind: 'guide',
    path: '/parking/rates-and-permits',
    title: 'Parking rates, permits and locations',
    summary: 'See what parking costs, when it is free, how to get a permit and where to park.',
    searchTerms: 'garage lot meter hourly monthly permit residential permit visitor pay by phone parkmobile passport bethesda silver spring wheaton free parking',
    who: 'Anyone parking in a county garage, lot or metered space. Residential permits are for people who live in a permit area.',
    sections: [
      {
        title: 'When you pay',
        text: ['Parking is free on Sundays and county holidays. Check the sign where you park.'],
        facts: [
          ['Garages and lots in Bethesda and Silver Spring', 'Monday to Saturday, 7 AM to 10 PM, at most locations.'],
          ['Garages and lots in Wheaton', 'Monday to Friday, 7 AM to 6 PM.'],
          ['Streets in Wheaton', 'Monday to Friday, 9 AM to 6 PM. $2.50 per hour.'],
        ],
      },
      {
        title: 'Pay by phone',
        text: ['Use the ParkMobile or Passport app. Some places take only ParkMobile. Each payment has a fee of $0.25 to $0.45.'],
        items: ['Check the web address before you pay with a QR code. Scammers put fake codes on meters.'],
      },
      {
        title: 'Monthly permits',
        text: ['A permit lets you park without paying the meter. It does not hold a space for you.'],
        facts: [
          ['Bethesda', '$195'],
          ['Silver Spring', '$132, or $195 for Garages 60 and 61'],
          ['Wheaton', '$132'],
          ['Montgomery Hills', '$90'],
          ['North Bethesda', '$123'],
        ],
        links: [{ label: 'Buy or renew a monthly permit', url: 'https://prodpci.etimspayments.com/pbw/include/montgomery/rpp_login.jsp' }],
      },
      {
        title: 'Residential permits',
        text: ['In a permit area, you need one to park on the street during posted hours. Permits are digital and linked to your license plate.'],
        facts: [
          ['Your own vehicle', '$20 a year for each vehicle. Your license and registration must show your address.'],
          ['Visitors', '$20 a year. Up to 2 for each home.'],
          ['Guests for up to 7 days', 'Call 240-777-8713 for approval. Once a month, for 2 to 5 vehicles.'],
        ],
        links: [{ label: 'Buy or renew a residential permit', url: 'https://montgomery.thepermitportal.com/' }],
      },
      {
        title: 'Bethesda garages and lots',
        text: ['Address and price per hour.'],
        facts: [
          ['Garage 11, Woodmont Corner', '7730 Woodmont Avenue, 20814 · $1.50'],
          ['Garage 31, Capital Crescent', '7171 Woodmont Avenue, 20814 · $1.50'],
          ['Garage 35, Woodmont-Rugby', '8216 Woodmont Avenue, 20814 · $1.50'],
          ['Garage 36, Auburn-Del Ray', '4910 Auburn Avenue, 20814 · $1.50'],
          ['Garage 40, Cordell-St. Elmo', '4935 St. Elmo Avenue, 20814 · $1.75'],
          ['Garage 42, Cheltenham', '4720 Cheltenham Drive, 20814 · $1.50'],
          ['Garage 47, Waverly', '7400 Waverly Street, 20814 · $1.75'],
          ['Garage 49, Metropolitan', '7601 Woodmont Avenue, 20814 · $1.50'],
          ['Garage 57, Bethesda-Elm', '4841 Bethesda Avenue, 20814 · $1.75'],
          ['Lot 8, St. Elmo Avenue', '4835 St. Elmo Avenue, 20814 · $2.00'],
          ['Lot 10, Leland Street', '4600 Leland Street, 20815 · $2.00'],
          ['Lot 24, Farm Women’s', '4601 Leland Street, 20815 · $2.00'],
          ['Lot 25, Maple Avenue', '4707 Highland Avenue, 20814 · $2.00'],
          ['Lot 28, Cordell Avenue', '4854 Cordell Avenue, 20814 · $2.00'],
          ['Lot 41, Middleton Lane', '4538 Middleton Lane, 20814 · $2.00'],
          ['Lot 44, West Virginia Avenue', '4704 West Virginia Avenue · $2.00'],
          ['Lot 81, Bethesda Library', '7400 Arlington Road, 20814 · $1.00'],
        ],
        items: [
          'Garage 11 opens to the public at 11 AM on weekdays.',
          'At Garage 31, drivers in accessible spaces must pay the hourly rate.',
          'At Lot 81, you pay Monday to Friday, 7 AM to 7 PM.',
        ],
      },
      {
        title: 'Silver Spring garages and lots',
        text: ['Address and price per hour.'],
        facts: [
          ['Garage 2, Spring Cameron', '8700 Cameron Street, 20910 · $1.00'],
          ['Garage 3, Thayer-Spring', '913 Silver Spring Avenue, 20910 · $1.00'],
          ['Garage 4, Fenton Street Village', '8110 Fenton Street, 20910 · $1.00'],
          ['Garage 5, Bonifant-Dixon', '1101 Bonifant Street, 20910 · $1.00'],
          ['Garage 7, Cameron-Second', '8530 Cameron Street, 20910 · $1.00'],
          ['Garage 9, Kennett Street', '8040 Kennett Street, 20910 · $1.00'],
          ['Garage 16, King-13th Street', '8025 13th Street, 20910 · $1.00'],
          ['Garage 58, NOAA Building', '1315 East-West Highway · $1.25'],
          ['Garage 60, Wayne Avenue', '921 Wayne Avenue, 20910 · $1.25'],
          ['Garage 61, Town Square', '801 Ellsworth Drive, 20910 · $1.25'],
          ['Lot 4, Fenton Village', '906 Silver Spring Avenue, 20910 · $1.00'],
          ['Lot 12, Columbia Boulevard', '1920 Seminary Road, 20910 · $0.50'],
          ['Lot 18, Gist and Philadelphia', '938 Philadelphia Avenue, 20910 · $1.25'],
          ['Lot 29, Bonifant and Easley', '811 Easley Street, 20910 · $1.25'],
          ['Lot 38, Bonifant Street', '920 Bonifant Street, 20910 · $1.25'],
          ['Lot 48, Georgia Avenue', '9401 Georgia Avenue, 20910 · $0.50'],
        ],
        items: [
          'Garage 2 closes for good in February 2027. Garage 22, at 8615 Georgia Avenue, opens that month.',
          'At Lots 12 and 48, you pay Monday to Friday, 9 AM to 6 PM.',
          'Lots 4 and 12 take payment by phone only.',
        ],
      },
      {
        title: 'Wheaton garages and lots',
        text: ['Address and price per hour.'],
        facts: [
          ['Garage 13, Wheaton Market Place', '11219 Grandview Avenue, 20902 · $1.75'],
          ['Garage 45, Amherst', '11304 Amherst Avenue, 20902 · $1.75'],
          ['Lot 13, Wheaton Market Place', '11219 Grandview Avenue, 20902 · $2.00'],
          ['Lot 14, Blueridge-Hickerson', '2425 Hickerson Drive, 20902 · $2.00'],
          ['Lot 17, Price-Fern', '2320 Price Avenue, 20902 · $2.00'],
          ['Lot 33, University', '2622 University Boulevard West, 20902 · $2.00'],
          ['Lot 34, Ennalls', '2510 Ennalls Avenue, 20902 · $2.00'],
        ],
      },
    ],
    goodToKnow: [
      'For more than a short visit, use a long-term space. Adding money does not extend the time limit, and the fine is $60.',
      'You can park overnight in county garages, but most limit how long a vehicle can stay.',
      'For questions about permits, call 240-777-8744. For parking tickets, call 240-453-0113.',
    ],
    cost: '$0.50 to $2.50 per hour, depending on the location.',
    action: {
      label: 'Pay your parking ticket',
      url: 'https://prodpci.etimspayments.com/pbw/include/montgomery/input.jsp',
    },
    links: [{ label: 'Accessible spaces, height limits and entrances at some garages', url: '/parking' }, HOLIDAYS],
    phone: '240-777-8740',
    sourceUrl: oldSiteUrl('parkingList'),
    checkedOn: CHECKED_ON,
    departmentId: 'dot',
  },
];
