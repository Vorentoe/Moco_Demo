import type { TextTable } from './row.ts';

export const GOVERNMENT_TEXT = {
  // Top of page
  'Government & Transparency': ['Gobierno y transparencia', 'Gouvernement et transparence', '县政府与透明度'],
  'Executive · County Council · Concejo del Condado · Open Data': ['Ejecutivo · Concejo del Condado · Datos abiertos', 'Exécutif · Conseil du comté · Données ouvertes', '县行政部门 · 县议会 · 开放数据'],
  'Government, Council & Transparency': ['Gobierno, Concejo y transparencia', 'Gouvernement, Conseil et transparence', '县政府、县议会与透明度'],
  'Look up your Councilmember, track legislation and Open Budget data, report fraud or waste, visit a Regional Services Center, or participate in accessible public hearings.': [
    'Busque a su concejal, siga la legislación y los datos del presupuesto abierto, denuncie fraude o despilfarro, visite un centro regional de servicios o participe en audiencias públicas accesibles.',
    'Trouvez votre conseiller, suivez la législation et les données du budget ouvert, signalez une fraude ou un gaspillage, rendez-vous dans un centre régional de services ou participez à des auditions publiques accessibles.',
    '查找您的县议员，跟踪立法和公开预算数据，举报欺诈或浪费，前往地区服务中心，或参加无障碍公开听证会。',
  ],
  Leadership: ['Autoridades', 'Dirigeants', '领导机构'],
  'Council & Open Data': ['Concejo y datos abiertos', 'Conseil et données ouvertes', '县议会与开放数据'],
  'Regional Centers': ['Centros regionales', 'Centres régionaux', '地区中心'],
  'Schools & Courts': ['Escuelas y tribunales', 'Écoles et tribunaux', '学校与法院'],
  'Montgomery County Public Hearing Hall': ['Sala de audiencias públicas del Condado de Montgomery', 'Salle d’audition publique du comté de Montgomery', '蒙哥马利县公开听证厅'],

  // Leadership offices from countyData.ts
  'Branches & Leadership Offices': ['Poderes y oficinas principales', 'Pouvoirs et bureaux dirigeants', '政府分支与领导办公室'],
  'View upcoming public hearings': ['Ver próximas audiencias públicas', 'Voir les prochaines auditions publiques', '查看即将举行的公开听证会'],
  'Office of the County Executive · Will Jawando': ['Oficina del Ejecutivo del Condado · Will Jawando', 'Bureau du chef de l’exécutif du comté · Will Jawando', '县长办公室 · Will Jawando'],
  'Oversees daily county operations, emergency management, department budgets, and public service delivery.': [
    'Supervisa las operaciones diarias del condado, el manejo de emergencias, los presupuestos de los departamentos y la prestación de servicios públicos.',
    'Supervise les activités quotidiennes du comté, la gestion des urgences, les budgets des services et les services publics.',
    '负责监督县政府日常运作、应急管理、部门预算和公共服务。',
  ],
  'Montgomery County Council · Concejo del Condado': ['Concejo del Condado de Montgomery', 'Conseil du comté de Montgomery', '蒙哥马利县议会'],
  'Enacts local laws, approves operating and capital budgets, and hosts accessible weekly public hearings.': [
    'Promulga leyes locales, aprueba los presupuestos operativos y de capital, y celebra audiencias públicas semanales accesibles.',
    'Adopte les lois locales, approuve les budgets de fonctionnement et d’investissement et tient chaque semaine des auditions publiques accessibles.',
    '制定地方法律，批准运营和资本预算，并每周举行无障碍公开听证会。',
  ],
  'ADA Title II Compliance Office': ['Oficina de Cumplimiento del Título II de la ADA', 'Bureau de conformité au titre II de l’ADA', 'ADA 第二章合规办公室'],
  'Coordinates ASL interpreters, CART captioning, Braille/large print documents, and facility accessibility.': [
    'Coordina intérpretes de ASL, subtítulos CART, documentos en braille o letra grande y la accesibilidad de las instalaciones.',
    'Coordonne les interprètes en ASL, le sous-titrage CART, les documents en braille ou en gros caractères et l’accessibilité des bâtiments.',
    '协调 ASL 手语翻译、CART 实时字幕、盲文/大字版文件和设施无障碍事宜。',
  ],
  'Office of the Inspector General (OIG)': ['Oficina del Inspector General (OIG)', 'Bureau de l’inspecteur général (OIG)', '监察长办公室 (OIG)'],
  'Independent watchdog investigating fraud, waste, abuse, and inefficiency in county government programs.': [
    'Organismo independiente que investiga fraude, despilfarro, abuso e ineficiencia en los programas del gobierno del condado.',
    'Organisme indépendant qui enquête sur la fraude, le gaspillage, les abus et l’inefficacité dans les programmes du comté.',
    '独立监督机构，调查县政府项目中的欺诈、浪费、滥用和低效问题。',
  ],

  // Council tools
  'Council Tools, Open Data & Oversight': ['Herramientas del Concejo, datos abiertos y supervisión', 'Outils du Conseil, données ouvertes et contrôle', '县议会工具、开放数据与监督'],
  'Direct links to the core civic lookup and transparency tools from montgomerycountymd.gov.': [
    'Enlaces directos a las principales herramientas de consulta y transparencia de montgomerycountymd.gov.',
    'Liens directs vers les principaux outils de recherche et de transparence de montgomerycountymd.gov.',
    '直接链接到 montgomerycountymd.gov 的主要公民查询和透明度工具。',
  ],
  'Find my Councilmember': ['Buscar a mi concejal', 'Trouver mon conseiller', '查找我的县议员'],
  'Official district lookup map': ['Mapa oficial de distritos', 'Carte officielle des districts', '官方选区查询地图'],
  'Enter your street address to look up your district and at-large Montgomery County Councilmembers.': [
    'Escriba su dirección para ver los concejales de su distrito y los que representan a todo el Condado de Montgomery.',
    'Saisissez votre adresse pour trouver les conseillers de votre district et ceux qui représentent tout le comté de Montgomery.',
    '输入您的街道地址，查询您所在选区的县议员和蒙哥马利县全县议员。',
  ],
  'Legislation & Resolutions': ['Legislación y resoluciones', 'Lois et résolutions', '立法与决议'],
  'Council bill search': ['Búsqueda de proyectos de ley del Concejo', 'Recherche de projets de loi du Conseil', '县议会法案查询'],
  'Search pending bills, enacted laws, zoning text amendments, and public hearing records.': [
    'Busque proyectos de ley pendientes, leyes promulgadas, enmiendas al texto de zonificación y registros de audiencias públicas.',
    'Recherchez les projets de loi en cours, les lois adoptées, les modifications du zonage et les comptes rendus d’auditions publiques.',
    '查询待审法案、已颁布法律、分区条文修正案和公开听证会记录。',
  ],
  'Open Budget': ['Presupuesto abierto', 'Budget ouvert', '公开预算'],
  'Operating & capital budgets': ['Presupuestos operativos y de capital', 'Budgets de fonctionnement et d’investissement', '运营和资本预算'],
  'Explore how county tax dollars are allocated across schools, transit, public safety, and health.': [
    'Vea cómo se reparten los impuestos del condado entre escuelas, transporte, seguridad pública y salud.',
    'Découvrez comment les impôts du comté sont répartis entre les écoles, les transports, la sécurité publique et la santé.',
    '了解县税款如何分配给学校、公交、公共安全和卫生。',
  ],
  'dataMontgomery & CountyStat': ['dataMontgomery y CountyStat', 'dataMontgomery et CountyStat', 'dataMontgomery 与 CountyStat'],
  'Open public datasets & performance': ['Datos públicos abiertos y desempeño', 'Données publiques ouvertes et performance', '公开数据集与绩效'],
  'Download open datasets on MC311 response times, transit ridership, safety, and county performance metrics.': [
    'Descargue datos abiertos sobre los tiempos de respuesta de MC311, los pasajeros del transporte público, la seguridad y el desempeño del condado.',
    'Téléchargez des données ouvertes sur les délais de réponse de MC311, la fréquentation des transports, la sécurité et la performance du comté.',
    '下载有关 MC311 响应时间、公交客流量、安全和县政府绩效指标的开放数据集。',
  ],
  'Boards, Committees & Commissions': ['Juntas, comités y comisiones', 'Conseils, comités et commissions', '理事会、委员会与专门委员会'],
  'Volunteer civic seats': ['Puestos cívicos voluntarios', 'Sièges civiques bénévoles', '志愿公民席位'],
  'Serve on local advisory boards shaping parks, housing, disability policy, transportation, and libraries.': [
    'Participe en juntas asesoras locales sobre parques, vivienda, políticas de discapacidad, transporte y bibliotecas.',
    'Siégez dans des conseils consultatifs locaux sur les parcs, le logement, le handicap, les transports et les bibliothèques.',
    '加入地方咨询委员会，参与制定公园、住房、残障政策、交通和图书馆事务。',
  ],
  'Report Fraud, Waste or Abuse (OIG)': ['Denunciar fraude, despilfarro o abuso (OIG)', 'Signaler une fraude, un gaspillage ou un abus (OIG)', '举报欺诈、浪费或滥用 (OIG)'],
  'Independent hotline · 240-777-7644': ['Línea independiente · 240-777-7644', 'Ligne indépendante · 240-777-7644', '独立热线 · 240-777-7644'],
  'Submit tips involving county funds, programs, or contracts to the Office of the Inspector General.': [
    'Envíe denuncias sobre fondos, programas o contratos del condado a la Oficina del Inspector General.',
    'Transmettez au Bureau de l’inspecteur général vos signalements sur les fonds, programmes ou contrats du comté.',
    '向监察长办公室举报涉及县政府资金、项目或合同的线索。',
  ],
  'Open official tool': ['Abrir la herramienta oficial', 'Ouvrir l’outil officiel', '打开官方工具'],
  'Open office page': ['Abrir la página de la oficina', 'Ouvrir la page du bureau', '打开办公室页面'],
  'How to ask about this': ['Cómo preguntar sobre esto', 'Comment se renseigner', '如何咨询此事'],

  // Regional centers. Center names stay in English, as they appear on signs.
  'Five Regional Services Centers': ['Cinco centros regionales de servicios', 'Cinq centres régionaux de services', '五个地区服务中心'],
  'Neighborhood county offices open weekdays 8:30 AM – 5:00 PM.': ['Oficinas del condado en su zona, abiertas de lunes a viernes de 8:30 AM a 5:00 PM.', 'Bureaux de proximité du comté, ouverts du lundi au vendredi de 8 h 30 à 17 h.', '社区县政府办公室，工作日上午 8:30 至下午 5:00 开放。'],
  'View full Regional Centers page': ['Ver la página completa de los centros regionales', 'Voir la page complète des centres régionaux', '查看地区中心完整页面'],

  // Separate agencies
  'Independent Offices, Schools, Courts & Cities': ['Oficinas independientes, escuelas, tribunales y ciudades', 'Bureaux indépendants, écoles, tribunaux et villes', '独立机构、学校、法院与城市'],
  'Some commonly searched services are run separately from Montgomery County Executive departments. Here is where to go directly.': [
    'Algunos servicios muy buscados no dependen de los departamentos del Ejecutivo del Condado de Montgomery. Aquí le indicamos adónde acudir directamente.',
    'Certains services très recherchés ne dépendent pas de l’exécutif du comté de Montgomery. Voici où vous adresser directement.',
    '一些常被查询的服务并非由蒙哥马利县行政部门管理。以下是您可直接联系的机构。',
  ],
  'Montgomery County Public Schools (MCPS)': ['Escuelas Públicas del Condado de Montgomery (MCPS)', 'Écoles publiques du comté de Montgomery (MCPS)', '蒙哥马利县公立学校 (MCPS)'],
  'Independent school system · 240-740-3000': ['Sistema escolar independiente · 240-740-3000', 'Système scolaire indépendant · 240-740-3000', '独立学校系统 · 240-740-3000'],
  'Student enrollment, school calendars, bus routes, and Board of Education meetings are managed separately by MCPS.': [
    'MCPS administra por separado la inscripción de estudiantes, los calendarios escolares, las rutas de autobús y las reuniones de la Junta de Educación.',
    'MCPS gère séparément les inscriptions, les calendriers scolaires, les lignes de bus et les réunions du Conseil de l’éducation.',
    '学生注册、校历、校车路线和教育委员会会议由 MCPS 单独管理。',
  ],
  'Courts & Judicial Services': ['Tribunales y servicios judiciales', 'Tribunaux et services judiciaires', '法院与司法服务'],
  'District & Circuit Courts · State Judiciary': ['Tribunales de Distrito y de Circuito · Poder Judicial estatal', 'Tribunaux de district et de circuit · Justice de l’État', '地区法院与巡回法院 · 州司法机构'],
  'Court dates, jury duty, traffic trials, and case lookups operate under the Maryland Judiciary (50 Maryland Ave, Rockville).': [
    'Las fechas de audiencia, el servicio de jurado, los juicios de tránsito y la consulta de casos dependen del Poder Judicial de Maryland (50 Maryland Ave, Rockville).',
    'Les dates d’audience, le service de juré, les procès routiers et la recherche de dossiers relèvent de la Justice du Maryland (50 Maryland Ave, Rockville).',
    '开庭日期、陪审义务、交通案件审理和案件查询由马里兰州司法机构负责 (50 Maryland Ave, Rockville)。',
  ],
  "State's Attorney's Office": ['Fiscalía del Estado', 'Bureau du procureur de l’État', '州检察官办公室'],
  'Independent elected office · 240-777-7300': ['Oficina electa independiente · 240-777-7300', 'Bureau élu indépendant · 240-777-7300', '独立民选机构 · 240-777-7300'],
  'Prosecution of criminal offenses and Victim & Witness Services.': ['Procesamiento de delitos y servicios para víctimas y testigos.', 'Poursuites pénales et services aux victimes et aux témoins.', '负责刑事起诉以及受害者和证人服务。'],
  "Sheriff's Office": ['Oficina del Sheriff', 'Bureau du shérif', '警长办公室'],
  'Independent elected office · 240-777-7000': ['Oficina electa independiente · 240-777-7000', 'Bureau élu indépendant · 240-777-7000', '独立民选机构 · 240-777-7000'],
  'Court security, domestic violence protective orders (24/7: 240-777-7016), warrants, and court-ordered evictions.': [
    'Seguridad de los tribunales, órdenes de protección por violencia doméstica (las 24 horas: 240-777-7016), órdenes judiciales y desalojos ordenados por un tribunal.',
    'Sécurité des tribunaux, ordonnances de protection contre les violences conjugales (24 h/24 : 240-777-7016), mandats et expulsions ordonnées par un tribunal.',
    '法院安保、家庭暴力保护令（全天候：240-777-7016）、令状和法院下令的驱逐。',
  ],
  'Incorporated Municipalities': ['Ciudades con gobierno propio', 'Villes ayant leur propre administration', '自治城市'],
  'Residents inside incorporated cities may have city-run trash pickup, police, permitting, or landlord-tenant rules.': [
    'En estas ciudades, la recolección de basura, la policía, los permisos o las reglas entre propietarios e inquilinos pueden depender de la ciudad.',
    'Dans ces villes, la collecte des ordures, la police, les permis ou les règles entre propriétaires et locataires peuvent relever de la ville.',
    '自治城市居民的垃圾收集、警务、许可或房东与租客规定可能由所在城市负责。',
  ],
  'Need a digital accessibility fix or ASL/CART?': ['¿Necesita corregir un problema de accesibilidad digital o pedir ASL/CART?', 'Un problème d’accessibilité numérique ou besoin d’ASL/CART ?', '需要解决数字无障碍问题或申请 ASL/CART？'],
  'Contact ADA Title II Compliance at 240-777-6197 (TTY 301-251-4850) or {email}.': [
    'Comuníquese con la oficina de Cumplimiento del Título II de la ADA al 240-777-6197 (TTY 301-251-4850) o escriba a {email}.',
    'Contactez le bureau de conformité au titre II de l’ADA au 240-777-6197 (TTY 301-251-4850) ou à {email}.',
    '请联系 ADA 第二章合规办公室：240-777-6197 (TTY 301-251-4850) 或 {email}。',
  ],
  'Request accommodation': ['Solicitar una adaptación', 'Demander un aménagement', '申请便利措施'],
} satisfies TextTable;
