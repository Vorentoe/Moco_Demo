import type { LanguageCode, Weekday } from '../types/county';

export interface TranslationPack {
  langName: string;
  skipToContent: string;
  navServices: string;
  navBusinesses: string;
  navDepartments: string;
  navNews: string;
  navGovernment: string;
  navSearch: string;
  callMc311: string;
  a11yLabel: string;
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
  ribbonMc311Title: string;
  ribbonMc311Value: string;
  ribbonMc311Sub: string;
  ribbonTrashTitle: string;
  ribbonTrashValue: string;
  ribbonTrashSub: string;
  ribbonTransitTitle: string;
  ribbonTransitValue: string;
  ribbonTransitSub: string;
  ribbonLibrariesTitle: string;
  ribbonLibrariesValue: string;
  ribbonLibrariesSub: string;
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
  departmentsHeading: string;
  departmentsSubheading: string;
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
  footerSuicideLifeline: string;
  footerOigHotline: string;
  footerAllDepartments: string;
  footerFullSearch: string;
  footerAlertSignup: string;
  footerRegionalCenters: string;
  footerFindCouncilmember: string;
  footerTrashSchedule: string;
  footerMc311Center: string;
  feedbackQuestion: string;
  feedbackYes: string;
  feedbackNo: string;
  feedbackThanksYes: string;
  feedbackPromptNo: string;
  feedbackPlaceholder: string;
  feedbackSubmit: string;
  feedbackReportMc311: string;
  feedbackThanksNo: string;
  mobileHome: string;
  mobileServices: string;
  mobileSchedule: string;
  mobileMenu: string;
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
    navServices: 'Services',
    navBusinesses: 'Businesses',
    navDepartments: 'Departments',
    navNews: 'News & Events',
    navGovernment: 'Government',
    navSearch: 'Search',
    callMc311: 'Call MC311',
    a11yLabel: 'Display & accessibility',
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
    ribbonMc311Title: 'MC311 Support',
    ribbonMc311Value: 'Dial 311',
    ribbonMc311Sub: '150+ languages · 240-777-0311',
    ribbonTrashTitle: 'Trash & Recycling',
    ribbonTrashValue: 'Check day',
    ribbonTrashSub: 'By street address',
    ribbonTransitTitle: 'Ride On Transit',
    ribbonTransitValue: 'Accessible fleet',
    ribbonTransitSub: 'Low-floor buses & route alerts',
    ribbonLibrariesTitle: 'Public Libraries',
    ribbonLibrariesValue: '21 branches',
    ribbonLibrariesSub: 'Free cards, Wi-Fi & study rooms',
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
    departmentsHeading: 'Departments & Agencies',
    departmentsSubheading:
      'Direct phone numbers, TTY lines, addresses, and office hours for Montgomery County departments.',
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
    footerSuicideLifeline: 'Suicide & Crisis Lifeline',
    footerOigHotline: 'OIG Fraud Hotline',
    footerAllDepartments: 'All 28 Departments & Offices',
    footerFullSearch: 'Full Search & Filters',
    footerAlertSignup: 'Alert Montgomery & Updates',
    footerRegionalCenters: 'Regional Services Centers',
    footerFindCouncilmember: 'Find my Councilmember',
    footerTrashSchedule: 'Trash & Recycling Schedule',
    footerMc311Center: 'MC311 Service Center',
    feedbackQuestion: 'Was this page helpful?',
    feedbackYes: 'Yes',
    feedbackNo: 'No',
    feedbackThanksYes: 'Thank you for letting us know. Your feedback helps keep county information clear.',
    feedbackPromptNo: 'Tell us what was missing or unclear (optional):',
    feedbackPlaceholder: 'Example: broken link, missing form, or unclear instructions',
    feedbackSubmit: 'Send feedback',
    feedbackReportMc311: 'Report issue via MC311',
    feedbackThanksNo: 'Thank you — your note has been recorded for our content team.',
    mobileHome: 'Home',
    mobileServices: 'Services',
    mobileSchedule: 'Schedule',
    menuSubtitle: 'Resident Portal Navigation',
    menuOpen: 'Open navigation menu',
    menuClose: 'Close navigation menu',
    menuSearchLabel: 'Search Montgomery County services, departments, and documents',
    menuSearchPlaceholder: 'Search services, permits, forms...',
    menuSearchGo: 'Go',
    menuRequestMc311: 'Request via MC311',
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
    mobileMenu: 'More',
  },
  es: {
    langName: 'Español',
    skipToContent: 'Saltar al contenido principal',
    navServices: 'Servicios',
    navBusinesses: 'Negocios',
    navDepartments: 'Departamentos',
    navNews: 'Noticias',
    navGovernment: 'Gobierno',
    navSearch: 'Buscar',
    callMc311: 'Llamar MC311',
    a11yLabel: 'Accesibilidad',
    languageLabel: 'Idioma',
    textSizeLabel: 'Texto',
    highContrast: 'Alto contraste',
    readableSpacing: 'Más espacio',
    reducedMotion: 'Menos movimiento',
    savedServices: 'Guardados',
    heroTitle: 'Servicios del condado, más claros y fáciles de usar',
    heroSubtitle:
      'Encuentre servicios diarios, pague impuestos, consulte horarios de reciclaje, use el transporte público o pida ayuda al Condado de Montgomery.',
    searchPlaceholder: 'Buscar servicios, departamentos u horarios',
    searchButton: 'Buscar',
    searchAria: 'Buscar servicios del Condado de Montgomery',
    popularTasks: 'Tareas frecuentes',
    noResults: 'No se encontraron resultados. Intente otra palabra o llame al MC311.',
    hubsHeading: 'Explorar por tema',
    hubHhsTitle: 'Alimentos, Salud y Ayuda (HHS)',
    hubHhsMeta: 'SNAP · Medicaid · Ayuda de energía',
    hubHousingTitle: 'Vivienda y Alquiler',
    hubHousingMeta: 'Límite 5.2% · Ayuda contra desalojo',
    hubBusinessTitle: 'Negocios, Empleos y Licitaciones',
    hubBusinessMeta: 'Subvenciones MOVE · Compras · Carreras',
    hubTransitTitle: 'Transporte, Ride On y Calles',
    hubTransitMeta: 'Autobuses gratis · Estacionamiento · Baches',
    hubParksTitle: 'Bibliotecas, Parques y Recreación',
    hubParksMeta: '21 sucursales · Piscinas · Permisos',
    hubAlertsTitle: 'Estado del Condado y Alertas',
    hubAlertsMeta: 'Estado de operaciones · Alert Montgomery',
    hubVotingTitle: 'Elecciones y Votación',
    hubVotingMeta: 'Inscripción · Voto por correo · Buzones electorales',
    hubGovTitle: 'Gobierno y Concejo',
    hubGovMeta: 'Mi Concejal · Presupuesto · OIG',
    ribbonMc311Title: 'Centro MC311',
    ribbonMc311Value: 'Marque 311',
    ribbonMc311Sub: '150+ idiomas · 240-777-0311',
    ribbonTrashTitle: 'Basura y Reciclaje',
    ribbonTrashValue: 'Ver día',
    ribbonTrashSub: 'Por dirección',
    ribbonTransitTitle: 'Transporte Ride On',
    ribbonTransitValue: 'Flota accesible',
    ribbonTransitSub: 'Autobuses con rampa y rutas',
    ribbonLibrariesTitle: 'Bibliotecas Públicas',
    ribbonLibrariesValue: '21 sucursales',
    ribbonLibrariesSub: 'Tarjetas gratis, Wi-Fi y salas',
    servicesHeading: 'Servicios para Residentes',
    servicesSubheading:
      'Explore los trámites más solicitados del Condado de Montgomery con pasos claros y costos.',
    filterAll: 'Todos',
    filterPayments: 'Pagos e Impuestos',
    filterProperty: 'Propiedad y Basura',
    filterTransit: 'Tránsito y Calles',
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
    scheduleBulk: 'Programar recolección de objetos grandes',
    scheduleAddressLabel: 'Dirección',
    scheduleAddressHint: 'Ejemplo: 10111 Parkwood Dr',
    scheduleSubmit: 'Buscar mi día',
    scheduleLoading: 'Buscando su dirección…',
    scheduleRecycling: 'Reciclaje y restos de jardín',
    scheduleTrash: 'Basura',
    scheduleNext: 'Próxima recolección: {date}',
    scheduleMoved: 'Se pasó un día después por un feriado.',
    schedulePrivate: 'El condado no recoge la basura aquí. Comuníquese con su empresa privada o su asociación de propietarios (HOA).',
    scheduleNoRecycling: 'No encontramos recolección de reciclaje del condado.',
    scheduleEligible: 'El condado recoge en casas unifamiliares y casas adosadas. Si es un apartamento, condominio o negocio, pregunte al administrador del edificio.',
    scheduleTown: '{town} tiene su propio servicio, así que su horario puede ser diferente al del condado.',
    scheduleTownLink: 'Ver el horario de {town}',
    scheduleNoService: 'No encontramos recolección del condado en esta dirección. Consulte el sitio del condado o llame al 311.',
    scheduleChoose: '¿Cuál es su dirección?',
    scheduleNotFound: 'No encontramos esa dirección. Incluya el número y el nombre de la calle, por ejemplo 10111 Parkwood Dr.',
    scheduleError: 'No podemos buscar direcciones en este momento. Consulte el sitio del condado o llame al 311.',
    schedulePrivacy: 'Enviamos su dirección al servicio de mapas del condado para encontrar su día. No la guardamos.',
    scheduleDays: { monday: 'Lunes', tuesday: 'Martes', wednesday: 'Miércoles', thursday: 'Jueves', friday: 'Viernes' },
    weatherUntil: 'hasta {end}.',
    weatherFromUntil: 'desde {start} hasta {end}.',
    weatherDetails: 'Ver detalles',
    weatherMore: '{count} más en la página de alertas',
    weatherDismiss: 'Cerrar',
    departmentsHeading: 'Departamentos y Agencias',
    departmentsSubheading:
      'Teléfonos directos, líneas TTY, direcciones y horarios de los departamentos del condado.',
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
      'Ofrecemos interpretación en más de 150 idiomas y adaptaciones ADA para todos los residentes.',
    requestAccommodation: 'Solicitar adaptación',
    footerAddress: '101 Monroe Street, Rockville, MD 20850',
    footerNote: 'Portal conceptual accesible para residentes del Condado de Montgomery, Maryland.',
    footerPopularHubs: 'Centros Populares',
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
    footerPoliceNonEmergency: 'Policía (no emergencia)',
    footerCrisisCenter: 'Centro de Crisis 24/7',
    footerSuicideLifeline: 'Línea de Crisis y Suicidio',
    footerOigHotline: 'Línea de Fraude OIG',
    footerAllDepartments: 'Todos los 28 Departamentos',
    footerFullSearch: 'Búsqueda Completa y Filtros',
    footerAlertSignup: 'Alert Montgomery y Avisos',
    footerRegionalCenters: 'Centros de Servicios Regionales',
    footerFindCouncilmember: 'Buscar mi Concejal',
    footerTrashSchedule: 'Horario de Basura y Reciclaje',
    footerMc311Center: 'Centro de Servicio MC311',
    feedbackQuestion: '¿Le resultó útil esta página?',
    feedbackYes: 'Sí',
    feedbackNo: 'No',
    feedbackThanksYes: 'Gracias por informarnos. Sus comentarios ayudan a mejorar la información del condado.',
    feedbackPromptNo: 'Cuéntenos qué faltó o no quedó claro (opcional):',
    feedbackPlaceholder: 'Ejemplo: enlace roto, formulario faltante o instrucciones poco claras',
    feedbackSubmit: 'Enviar comentario',
    feedbackReportMc311: 'Reportar por MC311',
    feedbackThanksNo: 'Gracias — hemos registrado su comentario para nuestro equipo editorial.',
    mobileHome: 'Inicio',
    mobileServices: 'Servicios',
    mobileSchedule: 'Horario',
    menuSubtitle: 'Navegación del portal para residentes',
    menuOpen: 'Abrir el menú de navegación',
    menuClose: 'Cerrar el menú de navegación',
    menuSearchLabel: 'Buscar servicios, departamentos y documentos del Condado de Montgomery',
    menuSearchPlaceholder: 'Buscar servicios, permisos...',
    menuSearchGo: 'Ir',
    menuRequestMc311: 'Solicitar por MC311',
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
    menuVotingMeta: 'Inscripción, boletas, buzones',
    menuGovMeta: 'Concejo, presupuesto, datos abiertos',
    mobileMenu: 'Más',
  },
  fr: {
    langName: 'Français',
    skipToContent: 'Aller au contenu principal',
    navServices: 'Services',
    navBusinesses: 'Entreprises',
    navDepartments: 'Départements',
    navNews: 'Actualités',
    navGovernment: 'Gouvernement',
    navSearch: 'Rechercher',
    callMc311: 'Appeler MC311',
    a11yLabel: 'Accessibilité',
    languageLabel: 'Langue',
    textSizeLabel: 'Taille',
    highContrast: 'Contraste élevé',
    readableSpacing: 'Espacement large',
    reducedMotion: 'Réduire animations',
    savedServices: 'Enregistrés',
    heroTitle: 'Les services du comté, plus simples et accessibles',
    heroSubtitle:
      'Accédez aux services essentiels, payez vos impôts, consultez les jours de collecte, utilisez Ride On ou contactez le comté de Montgomery.',
    searchPlaceholder: 'Rechercher services, départements ou horaires',
    searchButton: 'Rechercher',
    searchAria: 'Rechercher dans le portail du comté de Montgomery',
    popularTasks: 'Tâches courantes',
    noResults: 'Aucun résultat trouvé. Essayez un autre mot-clé ou appelez le MC311.',
    hubsHeading: 'Parcourir par thème',
    hubHhsTitle: 'Aide Alimentaire, Santé (HHS)',
    hubHhsMeta: 'SNAP · Medicaid · Aide énergie',
    hubHousingTitle: 'Logement et Loyer',
    hubHousingMeta: 'Plafond 5,2 % · Aide expulsion',
    hubBusinessTitle: 'Entreprises, Emplois et Appels d’offres',
    hubBusinessMeta: 'Subventions MOVE · Marchés · Carrières',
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
    ribbonMc311Title: 'Support MC311',
    ribbonMc311Value: 'Composez 311',
    ribbonMc311Sub: '150+ langues · 240-777-0311',
    ribbonTrashTitle: 'Déchets et Recyclage',
    ribbonTrashValue: 'Voir le jour',
    ribbonTrashSub: 'Par adresse',
    ribbonTransitTitle: 'Bus Ride On',
    ribbonTransitValue: 'Flotte accessible',
    ribbonTransitSub: 'Autobus accessibles et alertes',
    ribbonLibrariesTitle: 'Bibliothèques',
    ribbonLibrariesValue: '21 succursales',
    ribbonLibrariesSub: 'Cartes gratuites et Wi-Fi',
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
    scheduleBulk: 'Planifier la collecte des encombrants',
    scheduleAddressLabel: 'Adresse',
    scheduleAddressHint: 'Exemple : 10111 Parkwood Dr',
    scheduleSubmit: 'Trouver mon jour',
    scheduleLoading: 'Recherche de votre adresse…',
    scheduleRecycling: 'Recyclage et déchets de jardin',
    scheduleTrash: 'Ordures',
    scheduleNext: 'Prochaine collecte : {date}',
    scheduleMoved: 'Reportée d’un jour en raison d’un jour férié.',
    schedulePrivate: 'Le comté ne collecte pas les ordures ici. Contactez votre prestataire privé ou votre association de propriétaires (HOA).',
    scheduleNoRecycling: 'Aucune collecte de recyclage du comté trouvée.',
    scheduleEligible: 'Le comté dessert les maisons individuelles et mitoyennes. Pour un appartement, une copropriété ou une entreprise, adressez-vous au gestionnaire de l’immeuble.',
    scheduleTown: '{town} gère sa propre collecte ; son calendrier peut différer de celui du comté.',
    scheduleTownLink: 'Voir le calendrier de {town}',
    scheduleNoService: 'Aucune collecte du comté trouvée à cette adresse. Consultez le site du comté ou appelez le 311.',
    scheduleChoose: 'Quelle est votre adresse ?',
    scheduleNotFound: 'Adresse introuvable. Indiquez le numéro et le nom de la rue, par exemple 10111 Parkwood Dr.',
    scheduleError: 'La recherche d’adresse est indisponible pour le moment. Consultez le site du comté ou appelez le 311.',
    schedulePrivacy: 'Nous envoyons votre adresse au service cartographique du comté pour trouver votre jour. Nous ne la conservons pas.',
    scheduleDays: { monday: 'Lundi', tuesday: 'Mardi', wednesday: 'Mercredi', thursday: 'Jeudi', friday: 'Vendredi' },
    weatherUntil: 'jusqu’à {end}.',
    weatherFromUntil: 'de {start} à {end}.',
    weatherDetails: 'Voir les détails',
    weatherMore: '{count} de plus sur la page des alertes',
    weatherDismiss: 'Fermer',
    departmentsHeading: 'Départements et Agences',
    departmentsSubheading:
      'Numéros de téléphone, lignes TTY, adresses et horaires d’ouverture officiels.',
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
      'Interprétation dans plus de 150 langues et aménagements ADA disponibles sur demande.',
    requestAccommodation: 'Demander un aménagement',
    footerAddress: '101 Monroe Street, Rockville, MD 20850',
    footerNote: 'Concept de portail résident accessible pour le comté de Montgomery, Maryland.',
    footerPopularHubs: 'Pôles Populaires',
    footerGovernment: 'Gouvernement et Ressources',
    footerSafetyPolicies: 'Sécurité et Politiques',
    footerDocuments: 'Documents et PDF',
    footerCareers: 'Carrières du Comté',
    footerOpenData: 'Budget et Données Ouvertes',
    footerPublicRecords: 'Archives Publiques (MPIA)',
    footerAccessibilityStatement: 'Déclaration d’accessibilité',
    footerPrivacyPolicy: 'Confidentialité et Droits',
    footerFollowCounty: 'Suivre le Comté de Montgomery',
    footerBackToTop: 'Haut de page',
    footerStaffCms: 'Studio de Contenu (CMS)',
    footerLanguagesNote: 'Plus de 150 langues prises en charge',
    footerEmergency: 'Urgences',
    footerPoliceNonEmergency: 'Police (non-urgence)',
    footerCrisisCenter: 'Centre de Crise 24/7',
    footerSuicideLifeline: 'Ligne d’aide et crise',
    footerOigHotline: 'Ligne anti-fraude OIG',
    footerAllDepartments: 'Les 28 Départements et Bureaux',
    footerFullSearch: 'Recherche Complète et Filtres',
    footerAlertSignup: 'Alert Montgomery et Alertes',
    footerRegionalCenters: 'Centres de Services Régionaux',
    footerFindCouncilmember: 'Trouver mon Conseiller',
    footerTrashSchedule: 'Calendrier Déchets et Recyclage',
    footerMc311Center: 'Centre de Service MC311',
    feedbackQuestion: 'Cette page vous a-t-elle été utile ?',
    feedbackYes: 'Oui',
    feedbackNo: 'Non',
    feedbackThanksYes: 'Merci pour votre retour. Cela nous aide à garder les informations claires.',
    feedbackPromptNo: 'Dites-nous ce qui manquait ou manquait de clarté (facultatif) :',
    feedbackPlaceholder: 'Exemple : lien brisé, formulaire manquant ou instructions peu claires',
    feedbackSubmit: 'Envoyer',
    feedbackReportMc311: 'Signaler via MC311',
    feedbackThanksNo: 'Merci — votre remarque a été enregistrée pour notre équipe.',
    mobileHome: 'Accueil',
    mobileServices: 'Services',
    mobileSchedule: 'Collecte',
    menuSubtitle: 'Navigation du portail des résidents',
    menuOpen: 'Ouvrir le menu de navigation',
    menuClose: 'Fermer le menu de navigation',
    menuSearchLabel: 'Rechercher des services, départements et documents du comté de Montgomery',
    menuSearchPlaceholder: 'Services, permis, formulaires...',
    menuSearchGo: 'OK',
    menuRequestMc311: 'Demande via MC311',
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
    mobileMenu: 'Plus',
  },
  zh: {
    langName: '中文',
    skipToContent: '跳至主要内容',
    navServices: '居民服务',
    navBusinesses: '商业与招标',
    navDepartments: '政府部门',
    navNews: '新闻与活动',
    navGovernment: '县政府',
    navSearch: '搜索',
    callMc311: '拨打 MC311',
    a11yLabel: '无障碍显示',
    languageLabel: '语言',
    textSizeLabel: '字号',
    highContrast: '高对比度',
    readableSpacing: '宽行距',
    reducedMotion: '减少动画',
    savedServices: '已保存',
    heroTitle: '蒙哥马利县服务，更清晰、更易获取',
    heroSubtitle:
      '快速查询日常政务服务、在线缴税、垃圾与回收时间表、Ride On 公共交通或联系 MC311 获取多语言协助。',
    searchPlaceholder: '搜索服务、部门或时间表',
    searchButton: '搜索',
    searchAria: '搜索蒙哥马利县政府服务与部门',
    popularTasks: '常用服务',
    noResults: '未找到相关结果。请更换关键词或拨打 MC311。',
    hubsHeading: '按主题浏览',
    hubHhsTitle: '食品、健康与补助 (HHS)',
    hubHhsMeta: 'SNAP · 医保规则 · 能源补助',
    hubHousingTitle: '住房与租金支持',
    hubHousingMeta: '5.2% 涨幅计算器 · 防驱逐协助',
    hubBusinessTitle: '商业、就业与招标',
    hubBusinessMeta: 'MOVE 补助 · 政府采购 · 县府招聘',
    hubTransitTitle: '公交、Ride On 与道路',
    hubTransitMeta: '免费公交 · 停车 · 路面坑洞',
    hubParksTitle: '图书馆、公园与康乐',
    hubParksMeta: '21 家分馆 · 游泳池 · 许可',
    hubAlertsTitle: '县政府运营状态与警报',
    hubAlertsMeta: '运营状态 · Alert Montgomery',
    hubVotingTitle: '选举与投票',
    hubVotingMeta: '选民登记 · 邮寄投票 · 投票箱',
    hubGovTitle: '县政府与县议会',
    hubGovMeta: '查找议员 · 公开预算 · 监察长',
    ribbonMc311Title: 'MC311 客服',
    ribbonMc311Value: '拨打 311',
    ribbonMc311Sub: '150+ 种语言 · 240-777-0311',
    ribbonTrashTitle: '垃圾与回收',
    ribbonTrashValue: '查询日期',
    ribbonTrashSub: '按街道地址查询',
    ribbonTransitTitle: 'Ride On 公交',
    ribbonTransitValue: '无障碍车辆',
    ribbonTransitSub: '低地板巴士与实时提醒',
    ribbonLibrariesTitle: '公共图书馆',
    ribbonLibrariesValue: '21 家分馆',
    ribbonLibrariesSub: '免费办证、Wi-Fi 与自习室',
    servicesHeading: '居民服务中心',
    servicesSubheading: '以清晰易懂的语言浏览最常用的县政府服务、办理步骤和费用说明。',
    filterAll: '全部服务',
    filterPayments: '缴费与税务',
    filterProperty: '房产与环保',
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
    departmentsHeading: '县政府部门名录',
    departmentsSubheading: '查看各部门联系电话、TTY 听障专线、办公地址与服务时间。',
    departmentsSearchPlaceholder: '按名称或关键词筛选部门',
    newsHeading: '县政府新闻与公告',
    newsSubheading: '官方新闻发布、节假日服务调整及社区公共健康通知。',
    eventsHeading: '近期会议与活动',
    govHeading: '县政府架构与参与',
    govSubheading: '了解县长与县议会工作，参加无障碍公开听证会并关注社区决策。',
    accessibilityHeading: '无障碍与多语言支持',
    accessibilitySubheading: '我们致力于确保所有居民平等获取信息、公共设施和公开会议服务。',
    requestAccommodation: '申请无障碍协助',
    footerAddress: '101 Monroe Street, Rockville, MD 20850',
    footerNote: '马里兰州蒙哥马利县无障碍居民门户改版方案。',
    footerPopularHubs: '热门服务中心',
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
    footerLanguagesNote: '支持 150+ 种语言 · 提供免费口译服务',
    footerEmergency: '紧急报警',
    footerPoliceNonEmergency: '警方非紧急热线',
    footerCrisisCenter: '24 小时危机中心',
    footerSuicideLifeline: '心理危机援助热线',
    footerOigHotline: '监察长举报热线 (OIG)',
    footerAllDepartments: '全部 28 个政府部门',
    footerFullSearch: '全站搜索与筛选',
    footerAlertSignup: 'Alert Montgomery 预警订阅',
    footerRegionalCenters: '区域服务中心',
    footerFindCouncilmember: '查找所在选区议员',
    footerTrashSchedule: '垃圾与回收时间表',
    footerMc311Center: 'MC311 客服中心',
    feedbackQuestion: '此页面对您有帮助吗？',
    feedbackYes: '有帮助',
    feedbackNo: '没有帮助',
    feedbackThanksYes: '感谢反馈！您的意见有助于我们保持政务信息清晰准确。',
    feedbackPromptNo: '请告诉我们缺少或不清楚的内容（选填）：',
    feedbackPlaceholder: '例如：链接失效、缺少表格或说明不够清晰',
    feedbackSubmit: '提交反馈',
    feedbackReportMc311: '通过 MC311 反馈问题',
    feedbackThanksNo: '感谢反馈，我们已记录您的意见供内容团队改进。',
    mobileHome: '首页',
    mobileServices: '服务',
    mobileSchedule: '回收日',
    menuSubtitle: '居民门户导航',
    menuOpen: '打开导航菜单',
    menuClose: '关闭导航菜单',
    menuSearchLabel: '搜索蒙哥马利县的服务、部门和文件',
    menuSearchPlaceholder: '搜索服务、许可、表格...',
    menuSearchGo: '搜索',
    menuRequestMc311: '通过 MC311 提交请求',
    menuCall311: '拨打 311',
    menuExplore: '浏览门户',
    menuSections: '门户栏目',
    textSizeDefault: '默认字号',
    textSizeLarge: '大字号',
    textSizeXlarge: '特大字号',
    menuHhsMeta: '食品、医疗补助、账单',
    menuHousingMeta: '租金上限、维修、补助',
    menuTransitMeta: 'Ride On、停车、路面坑洞',
    menuParksMeta: '21 家分馆、游泳池、康乐',
    menuBusinessMeta: '执照、招标、招聘',
    menuAlertsMeta: '运营状态、天气',
    menuVotingMeta: '选民登记、选票、投票箱',
    menuGovMeta: '县议会、预算、开放数据',
    mobileMenu: '更多',
  },
};
