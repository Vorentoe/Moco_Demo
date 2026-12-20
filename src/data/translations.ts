import type { LanguageCode } from '../types/county';

export interface TranslationPack {
  langName: string;
  skipToContent: string;
  navServices: string;
  navDepartments: string;
  navNews: string;
  navGovernment: string;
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
  scheduleHeading: string;
  scheduleSubheading: string;
  scheduleInputLabel: string;
  schedulePlaceholder: string;
  scheduleLookupBtn: string;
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
  mobileHome: string;
  mobileServices: string;
  mobileSchedule: string;
  mobileMenu: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  en: {
    langName: 'English',
    skipToContent: 'Skip to main content',
    navServices: 'Services',
    navDepartments: 'Departments',
    navNews: 'News & Events',
    navGovernment: 'Government',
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
    ribbonMc311Title: 'MC311 Support',
    ribbonMc311Value: 'Dial 311',
    ribbonMc311Sub: '150+ languages · 240-777-0311',
    ribbonTrashTitle: 'Trash & Recycling',
    ribbonTrashValue: 'Check day',
    ribbonTrashSub: 'By ZIP code or community',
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
    scheduleHeading: 'Check Your Collection Schedule',
    scheduleSubheading:
      'Select your community or enter a Montgomery County ZIP code to view trash, recycling, yard trim, and bulk pickup guidance.',
    scheduleInputLabel: 'ZIP code or community',
    schedulePlaceholder: 'Enter ZIP (e.g. 20850, 20910)',
    scheduleLookupBtn: 'Look up',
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
    footerNote: 'Official resident portal concept for Montgomery County, Maryland.',
    mobileHome: 'Home',
    mobileServices: 'Services',
    mobileSchedule: 'Schedule',
    mobileMenu: 'More',
  },
  es: {
    langName: 'Español',
    skipToContent: 'Saltar al contenido principal',
    navServices: 'Servicios',
    navDepartments: 'Departamentos',
    navNews: 'Noticias',
    navGovernment: 'Gobierno',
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
    ribbonMc311Title: 'Centro MC311',
    ribbonMc311Value: 'Marque 311',
    ribbonMc311Sub: '150+ idiomas · 240-777-0311',
    ribbonTrashTitle: 'Basura y Reciclaje',
    ribbonTrashValue: 'Ver día',
    ribbonTrashSub: 'Por código postal o comunidad',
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
    scheduleHeading: 'Consulte su Horario de Recolección',
    scheduleSubheading:
      'Elija su comunidad o ingrese su código postal para ver los días de basura, reciclaje y residuos de jardín.',
    scheduleInputLabel: 'Código postal o comunidad',
    schedulePlaceholder: 'Ej. 20850, 20910',
    scheduleLookupBtn: 'Consultar',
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
    mobileHome: 'Inicio',
    mobileServices: 'Servicios',
    mobileSchedule: 'Horario',
    mobileMenu: 'Más',
  },
  fr: {
    langName: 'Français',
    skipToContent: 'Aller au contenu principal',
    navServices: 'Services',
    navDepartments: 'Départements',
    navNews: 'Actualités',
    navGovernment: 'Gouvernement',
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
    ribbonMc311Title: 'Support MC311',
    ribbonMc311Value: 'Composez 311',
    ribbonMc311Sub: '150+ langues · 240-777-0311',
    ribbonTrashTitle: 'Déchets et Recyclage',
    ribbonTrashValue: 'Voir le jour',
    ribbonTrashSub: 'Par code postal ou quartier',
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
    scheduleHeading: 'Vérifier Votre Jour de Collecte',
    scheduleSubheading:
      'Sélectionnez votre ville ou entrez un code postal pour connaître les jours de collecte des déchets et du recyclage.',
    scheduleInputLabel: 'Code postal ou ville',
    schedulePlaceholder: 'Ex. 20850, 20910',
    scheduleLookupBtn: 'Rechercher',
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
    mobileHome: 'Accueil',
    mobileServices: 'Services',
    mobileSchedule: 'Collecte',
    mobileMenu: 'Plus',
  },
  zh: {
    langName: '中文',
    skipToContent: '跳至主要内容',
    navServices: '居民服务',
    navDepartments: '政府部门',
    navNews: '新闻与活动',
    navGovernment: '县政府',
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
    ribbonMc311Title: 'MC311 客服',
    ribbonMc311Value: '拨打 311',
    ribbonMc311Sub: '150+ 种语言 · 240-777-0311',
    ribbonTrashTitle: '垃圾与回收',
    ribbonTrashValue: '查询日期',
    ribbonTrashSub: '按邮编或社区查询',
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
    scheduleHeading: '查询垃圾与回收时间表',
    scheduleSubheading: '选择社区或输入邮政编码，查看垃圾、回收、园林废弃物与大件清运指南。',
    scheduleInputLabel: '邮政编码或社区',
    schedulePlaceholder: '例如 20850、20910',
    scheduleLookupBtn: '查询',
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
    mobileHome: '首页',
    mobileServices: '服务',
    mobileSchedule: '回收日',
    mobileMenu: '更多',
  },
};
