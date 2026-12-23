# Resident pages first: redesign plan

Prepared December 22, 2026. Scope: pages residents use to get something done. Business, council, budget and internal pages come later.

**62 pages, three of them templates, would take over from about 1,800 current county pages.**

## Step 0: Foundations

Do these first. Until they are done, no current page can be retired safely.

1. Replace `#` addresses (`#housing`) with normal ones (`/housing/rent-help`), and keep the old `#` links working.
2. Send redirects from the server with status 301. Today the browser handles them, and only 5 are mapped.
3. Build one resident page layout: what it is, who can use it, what you need, how to do it, cost, phone and TTY, last checked date.
4. Build the three templates: Ride On route, parking facility, home permit.
5. Fix the two dead links in `src/types/cms.ts` (benefits checklist, residential permit guide).

## Wave 1: What residents ask 311 for (14 pages)

These cover the county's published [MC311 top services](https://www.montgomerycountymd.gov/mc311-contact-center/mc311-top-services). Two listed items have no page here: business recycling (out of scope) and cable complaints (owner to be decided).

| # | Page | Address | Current pages (approx.) |
|---|---|---|---|
| 1 | Recycling and trash at home | `/trash/recycling` | 21 |
| 3 | Bulk trash and scrap metal pickup | `/trash/bulk-pickup` | 2 |
| 10 | Pets: licensing, adoption, lost and dead animals | `/pets` | 41 |
| 11 | Report a road, sidewalk or drain problem | `/roads/report-a-problem` | 24 |
| 12 | County trees: prune, remove or plant | `/roads/trees` | 10 |
| 13 | Streetlights, signals and signs | `/roads/lights-signals-signs` | 13 |
| 14 | Speeding, speed humps and traffic studies | `/roads/speeding` | 10 |
| 16 | Ride On routes and schedules (template) | `/ride-on/routes` | 84 |
| 23 | Tenant rights and landlord disputes | `/housing/tenant-rights` | 35 |
| 25 | Report a housing code problem | `/housing/report-a-problem` | 4 |
| 26 | Affordable homes to rent or buy (MPDU) | `/housing/affordable-homes` | 16 |
| 45 | Property tax: pay, credits and appeals | `/taxes/property-tax` | 42 |
| 48 | Permit status, inspections and fees | `/permits/status-inspections-fees` | 37 |
| 51 | Consumer complaints | `/safety/consumer-complaints` | 41 |

## Wave 2: Urgent and essential needs (22 pages)

| # | Page | Address | Current pages (approx.) |
|---|---|---|---|
| 8 | Flooding and drainage | `/home/flooding` | 20 |
| 15 | Snow removal | `/roads/snow` | 15 |
| 21 | Pay or contest a ticket | `/tickets` | 8 |
| 22 | Rent help and eviction | `/housing/rent-help` | 15 |
| 24 | Rent stabilization | `/housing/rent-stabilization` | 8 |
| 29 | Homeless services and shelter | `/housing/homeless-services` | 35 |
| 30 | Food help | `/health/food` | 9 |
| 31 | Benefits: SNAP, cash and Medicaid | `/health/benefits` | 19 |
| 32 | Energy and utility bill help | `/health/utility-bills` | 1 |
| 33 | Health clinics and care without insurance | `/health/clinics` | 15 |
| 34 | Vaccines | `/health/vaccines` | 8 |
| 35 | Dental care | `/health/dental` | 13 |
| 36 | Pregnancy, sexual and reproductive health | `/health/pregnancy-reproductive` | 13 |
| 37 | Mental health and crisis help | `/health/mental-health` | 99 |
| 38 | Opioids and substance use | `/health/substance-use` | 27 |
| 39 | Child care and early childhood | `/family/child-care` | 30 |
| 40 | Help for older adults and caregivers | `/family/older-adults` | 87 |
| 41 | Disability services | `/family/disability` | 104 |
| 42 | Veterans services | `/family/veterans` | 25 |
| 43 | Domestic violence and abuse help | `/safety/domestic-violence` | 63 |
| 44 | Birth and death certificates | `/records/birth-death` | 1 |
| 53 | Emergency preparedness | `/safety/prepare` | 37 |

## Wave 3: Everyday life (26 pages)

| # | Page | Address | Current pages (approx.) |
|---|---|---|---|
| 2 | Transfer Station, drop-off and what goes where | `/trash/drop-off` | 22 |
| 4 | Food scraps and composting | `/trash/food-scraps` | 12 |
| 5 | Leaf collection and yard trim | `/trash/leaves` | 2 |
| 6 | Lawn, garden and RainScapes | `/home/lawn-garden` | 66 |
| 7 | Noise complaints | `/home/noise` | 5 |
| 9 | Home energy savings | `/home/energy-savings` | 10 |
| 17 | Ride On fares and passes | `/ride-on/fares` | 5 |
| 18 | Flash, Flex and Extra service | `/ride-on/flash-flex-extra` | 11 |
| 19 | Rides for older adults and people with disabilities | `/rides/older-adults-disabilities` | 6 |
| 20 | Parking: find, permits and garages (template) | `/parking` | 55 |
| 27 | Help for homeowners and repairs | `/housing/homeowner-help` | 2 |
| 28 | HOA and condo disputes | `/housing/hoa-condo` | 33 |
| 46 | Tax sale | `/taxes/tax-sale` | 4 |
| 47 | Home permits by project (template) | `/permits/home-projects` | 40 |
| 49 | Police reports, records and districts | `/safety/police-reports` | 124 |
| 50 | Scams and fraud | `/safety/scams` | 53 |
| 52 | Fire safety, smoke alarms and home visits | `/safety/fire-safety` | 105 |
| 54 | Discrimination and civil rights complaints | `/rights/discrimination` | 55 |
| 55 | Immigrant services, citizenship and English classes | `/immigrants` | 76 |
| 56 | Jury duty | `/courts/jury-duty` | 10 |
| 57 | Court help without a lawyer | `/courts/self-help` | 36 |
| 58 | Library cards, borrowing and services | `/libraries` | 10 |
| 59 | Camps, classes and registration | `/recreation/classes-camps` | 89 |
| 60 | Pools, centers and passes | `/recreation/pools-centers` | 56 |
| 61 | Book a school or public space | `/spaces/book` | 81 |
| 62 | Volunteer | `/volunteer` | 62 |

## When a current page can be retired

- Its content is on the new page, or the department agreed to drop it.
- The department confirmed the facts, fees and phone numbers.
- The new page passes an accessibility check and is available in the site's languages.
- A 301 redirect is live and tested.

## Stays on other systems

Property tax payment, pickup-day lookup, 311 requests, recreation registration, library accounts, Maryland benefits applications and permit eServices. New pages explain the task, then link there.

## Limits of this plan

- Current-page counts match on web address, so they are approximate. Some pages count toward more than one new page.
- Wave 1 follows a published list without volumes. The detailed 311 data requires a login. Waves 2 and 3 are judgment; traffic data could change the order.
- PDFs are not counted.
- The 23 departments without a page are deferred. Their main resident tasks (jury duty, court help, discrimination complaints, domestic violence help) are included above.
