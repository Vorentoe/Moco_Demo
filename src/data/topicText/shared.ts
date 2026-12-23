import type { TextTable } from './row.ts';

/** Wording used by several topic pages, and by the built-in service cards and photos they show. */
export const SHARED_TOPIC_TEXT = {
  Free: ['Gratis', 'Gratuit', '免费'],
  'Montgomery County Residential Neighborhood': ['Vecindario residencial del Condado de Montgomery', 'Quartier résidentiel du comté de Montgomery', '蒙哥马利县住宅社区'],
  Breadcrumb: ['Ruta de navegación', 'Fil d’Ariane', '页面路径'],
  'View steps & requirements': ['Ver pasos y requisitos', 'Voir les étapes et les conditions', '查看步骤和要求'],

  // Service cards from countyData.ts
  'Transit & Roads': ['Transporte y calles', 'Transports et routes', '公交与道路'],
  'Parks & Libraries': ['Parques y bibliotecas', 'Parcs et bibliothèques', '公园与图书馆'],
  'Business & Permits': ['Negocios y permisos', 'Entreprises et permis', '商业与许可'],
  'Jobs & Careers': ['Empleos y carreras', 'Emplois et carrières', '工作与职业'],
  'Department of Transportation': ['Departamento de Transporte', 'Service des transports', '交通部'],
  'Emergency Management (OEMHS)': ['Manejo de Emergencias (OEMHS)', 'Gestion des urgences (OEMHS)', '应急管理办公室 (OEMHS)'],
  'Public Libraries (MCPL)': ['Bibliotecas Públicas (MCPL)', 'Bibliothèques publiques (MCPL)', '公共图书馆 (MCPL)'],
  'Montgomery County Recreation': ['Recreación del Condado de Montgomery', 'Loisirs du comté de Montgomery', '蒙哥马利县康乐部'],
  'Community Use of Public Facilities': ['Uso Comunitario de Instalaciones Públicas', 'Usage communautaire des installations publiques', '公共设施社区使用办公室'],
  'Permitting Services': ['Servicios de Permisos', 'Service des permis', '许可服务部'],
  'Office of Human Resources': ['Oficina de Recursos Humanos', 'Bureau des ressources humaines', '人力资源办公室'],
  'Free public service': ['Servicio público gratuito', 'Service public gratuit', '免费公共服务'],

  'Report Potholes & Streetlights': ['Reportar baches y alumbrado público', 'Signaler un nid-de-poule ou un lampadaire', '报告路面坑洞和路灯故障'],
  'Flag damaged pavement, dark streetlights, faded crosswalks, or fallen trees.': [
    'Reporte pavimento dañado, luces apagadas, cruces peatonales borrosos o árboles caídos.',
    'Signalez une chaussée abîmée, un lampadaire éteint, un passage piéton effacé ou un arbre tombé.',
    '报告路面破损、路灯不亮、人行横道褪色或树木倒塌。',
  ],
  '2 minutes to report': ['2 minutos para reportar', '2 minutes pour signaler', '报告约需 2 分钟'],
  'Ride On Bus & Accessible Transit': ['Autobús Ride On y transporte accesible', 'Bus Ride On et transport accessible', 'Ride On 公交与无障碍交通'],
  'Ride free on every Ride On and Flash bus. Find routes, schedules, and ramp access.': [
    'Viaje gratis en todos los autobuses Ride On y Flash. Encuentre rutas, horarios y acceso con rampa.',
    'Voyagez gratuitement dans tous les bus Ride On et Flash. Trouvez les lignes, les horaires et l’accès par rampe.',
    '所有 Ride On 和 Flash 公交均免费。查询路线、时刻表和坡道设施。',
  ],
  'Immediate route planning': ['Planifique su ruta al instante', 'Itinéraire immédiat', '即时规划路线'],
  'Free for everyone on Ride On, Flex & Flash': ['Gratis para todos en Ride On, Flex y Flash', 'Gratuit pour tous sur Ride On, Flex et Flash', 'Ride On、Flex 和 Flash 对所有人免费'],
  'Alert Montgomery Emergency Alerts': ['Alertas de emergencia de Alert Montgomery', 'Alertes d’urgence Alert Montgomery', 'Alert Montgomery 紧急警报'],
  'Get free text, email, and voice alerts for severe weather, traffic, and school closures.': [
    'Reciba alertas gratuitas por texto, correo electrónico y voz sobre mal tiempo, tráfico y cierres de escuelas.',
    'Recevez gratuitement des alertes par SMS, e-mail et message vocal : intempéries, circulation et fermetures d’écoles.',
    '免费接收有关恶劣天气、交通和学校停课的短信、电子邮件和语音警报。',
  ],
  '3 minutes to sign up': ['3 minutos para inscribirse', '3 minutes pour s’inscrire', '注册约需 3 分钟'],

  'Public Libraries & Free Wi-Fi': ['Bibliotecas públicas y Wi-Fi gratis', 'Bibliothèques publiques et Wi-Fi gratuit', '公共图书馆与免费 Wi-Fi'],
  'Get a free MCPL library card, reserve study rooms, borrow audiobooks, or book tech help.': [
    'Obtenga una tarjeta gratuita de MCPL, reserve salas de estudio, pida audiolibros prestados o solicite ayuda con tecnología.',
    'Obtenez une carte MCPL gratuite, réservez une salle d’étude, empruntez des livres audio ou demandez une aide informatique.',
    '免费办理 MCPL 借书证、预订自习室、借阅有声书或预约技术帮助。',
  ],
  'Free for residents': ['Gratis para residentes', 'Gratuit pour les résidents', '居民免费'],
  'Recreation Classes & Senior Centers': ['Clases de recreación y centros para adultos mayores', 'Cours de loisirs et centres pour seniors', '康乐课程与老年中心'],
  'Register for aquatics, adaptive recreation, youth camps, and active adult programs.': [
    'Inscríbase en actividades acuáticas, recreación adaptada, campamentos juveniles y programas para adultos activos.',
    'Inscrivez-vous aux activités aquatiques, aux loisirs adaptés, aux camps pour jeunes et aux programmes pour adultes actifs.',
    '报名参加水上活动、适应性康乐、青少年营和活力长者项目。',
  ],
  'Free resident passes available · Fee assistance offered': ['Pases gratuitos para residentes · Ayuda con las cuotas', 'Abonnements gratuits pour les résidents · Aide pour les frais', '提供居民免费通行证 · 可申请费用补助'],
  'Rent a School, Room or Athletic Field': ['Alquilar una escuela, un salón o una cancha', 'Louer une école, une salle ou un terrain de sport', '租用学校、房间或运动场'],
  'Reserve county meeting rooms, auditoriums, gyms, or fields through CUPF.': [
    'Reserve salas de reuniones, auditorios, gimnasios o canchas del condado a través de CUPF.',
    'Réservez des salles de réunion, auditoriums, gymnases ou terrains du comté auprès de CUPF.',
    '通过 CUPF 预订县属会议室、礼堂、体育馆或运动场。',
  ],
  'Fees usually apply; some nonprofits can get help': ['Suele haber cargos; algunas organizaciones sin fines de lucro pueden recibir ayuda', 'Généralement payant ; certaines associations peuvent être aidées', '通常收费；部分非营利组织可获得补助'],

  'Building Permits & Inspections': ['Permisos de construcción e inspecciones', 'Permis de construire et inspections', '建筑许可与检查'],
  'Apply for residential renovations, deck or solar permits, zoning checks, and inspections.': [
    'Solicite permisos para renovaciones, terrazas o paneles solares, consultas de zonificación e inspecciones.',
    'Demandez un permis pour rénover, construire une terrasse ou installer du solaire, une vérification du zonage ou une inspection.',
    '申请住宅翻修、露台或太阳能许可、分区核查和检查。',
  ],
  '15–30 minutes to apply': ['15 a 30 minutos para solicitar', '15 à 30 minutes pour la demande', '申请约需 15 至 30 分钟'],
  'Business Licensing & Local Support': ['Licencias comerciales y apoyo local', 'Licences commerciales et aide locale', '营业执照与本地支持'],
  'Register a local business, review food safety rules, or access small business grants.': [
    'Registre un negocio local, consulte las normas de seguridad alimentaria o acceda a subvenciones para pequeñas empresas.',
    'Enregistrez une entreprise locale, consultez les règles de sécurité alimentaire ou accédez aux subventions pour petites entreprises.',
    '注册本地企业、查看食品安全规定或申请小企业补助金。',
  ],
  '15 minutes online': ['15 minutos en línea', '15 minutes en ligne', '在线约需 15 分钟'],
  'County Jobs & Careers': ['Empleos y carreras en el condado', 'Emplois et carrières au comté', '县政府工作与职业'],
  'Browse civil service roles, internships, seasonal positions, and benefits info.': [
    'Explore puestos de servicio público, pasantías, trabajos de temporada e información sobre beneficios.',
    'Consultez les postes de la fonction publique, les stages, les emplois saisonniers et les avantages sociaux.',
    '浏览公务员职位、实习、季节性工作和福利信息。',
  ],
  '20–30 minutes to apply': ['20 a 30 minutos para solicitar', '20 à 30 minutes pour postuler', '申请约需 20 至 30 分钟'],

  // Photo captions and descriptions from countyMedia.ts
  'Ride On serves 80+ wheelchair-accessible routes across Montgomery County.': ['Ride On ofrece más de 80 rutas accesibles para sillas de ruedas en el Condado de Montgomery.', 'Ride On dessert plus de 80 lignes accessibles en fauteuil roulant dans le comté de Montgomery.', 'Ride On 在蒙哥马利县运营 80 多条轮椅无障碍路线。'],
  '21 public library branches, 420+ parks, and year-round recreation programs.': ['21 bibliotecas públicas, más de 420 parques y programas de recreación todo el año.', '21 bibliothèques publiques, plus de 420 parcs et des loisirs toute l’année.', '21 家公共图书馆分馆、420 多个公园和全年康乐项目。'],
  'SNAP, Medicaid, family care, senior services, and 24/7 crisis support.': ['SNAP, Medicaid, atención familiar, servicios para adultos mayores y apoyo en crisis las 24 horas.', 'SNAP, Medicaid, aide aux familles, services aux seniors et soutien de crise 24 h/24.', 'SNAP、Medicaid、家庭护理、长者服务和全天候危机支持。'],
  'Small business licensing, commercial permits, and county procurement.': ['Licencias para pequeñas empresas, permisos comerciales y contratación del condado.', 'Licences pour petites entreprises, permis commerciaux et marchés publics du comté.', '小企业执照、商业许可和县政府采购。'],
  'Voter registration, mail-in ballots, drop boxes, and accessible early voting.': ['Registro de votantes, voto por correo, buzones y votación anticipada accesible.', 'Inscription électorale, vote par correspondance, boîtes de dépôt et vote anticipé accessible.', '选民登记、邮寄选票、投票箱和无障碍提前投票。'],
  'County Executive, County Council hearings, open budgets, and 28 departments.': ['Ejecutivo del Condado, audiencias del Concejo, presupuestos abiertos y 28 departamentos.', 'Chef de l’exécutif du comté, auditions du Conseil, budgets ouverts et 28 services.', '县长、县议会听证会、公开预算和 28 个部门。'],
  'Montgomery County Ride On bus serving local commuters along a tree-lined street.': ['Autobús Ride On del Condado de Montgomery con pasajeros en una calle arbolada.', 'Bus Ride On du comté de Montgomery et ses passagers dans une rue bordée d’arbres.', '蒙哥马利县 Ride On 公交车行驶在绿树成荫的街道上接送乘客。'],
  'Cyclists using a green separated bike lane and pedestrians crossing a wide crosswalk along a Montgomery County boulevard.': ['Ciclistas en un carril verde separado y peatones en un cruce ancho de una avenida del Condado de Montgomery.', 'Cyclistes sur une piste cyclable verte séparée et piétons sur un large passage le long d’un boulevard du comté de Montgomery.', '蒙哥马利县一条大道上，骑行者使用绿色隔离自行车道，行人走过宽阔的人行横道。'],
  'Modern brick Montgomery County public parking garage with EV charging stations and wide pedestrian walkways.': ['Estacionamiento público moderno de ladrillo del Condado de Montgomery, con cargadores para autos eléctricos y pasillos peatonales amplios.', 'Parking public moderne en brique du comté de Montgomery, avec bornes de recharge et larges allées piétonnes.', '蒙哥马利县现代砖砌公共停车楼，配有电动车充电站和宽敞的人行通道。'],
  'Residents reading and meeting inside a sunlit Montgomery County public library.': ['Residentes leyendo y reuniéndose en una biblioteca pública luminosa del Condado de Montgomery.', 'Résidents lisant et se réunissant dans une bibliothèque publique lumineuse du comté de Montgomery.', '居民在阳光明媚的蒙哥马利县公共图书馆内阅读和聚会。'],
  'Tree-lined Montgomery County park trail and greenway in daylight.': ['Sendero arbolado de un parque del Condado de Montgomery a la luz del día.', 'Sentier arboré d’un parc du comté de Montgomery en plein jour.', '白天绿树成荫的蒙哥马利县公园步道和绿道。'],
  'County staff greeting diverse residents, including a senior in a wheelchair and a parent with a toddler, at an accessible Family Resources desk.': ['Personal del condado atiende a residentes diversos, entre ellos una persona mayor en silla de ruedas y un adulto con un niño pequeño, en un mostrador accesible de recursos familiares.', 'Des agents du comté accueillent des résidents, dont une personne âgée en fauteuil roulant et un parent avec un jeune enfant, à un guichet accessible de ressources familiales.', '县政府工作人员在无障碍家庭资源服务台接待不同居民，包括一位坐轮椅的长者和一位带幼儿的家长。'],
  'Shoppers and local business owners outside independent brick storefronts and outdoor cafe seating on a Montgomery County main street.': ['Compradores y dueños de negocios frente a tiendas de ladrillo y mesas de café al aire libre en una calle principal del Condado de Montgomery.', 'Clients et commerçants devant des boutiques indépendantes en brique et une terrasse de café, dans une rue principale du comté de Montgomery.', '蒙哥马利县主街上，顾客和本地店主站在独立砖砌店面和露天咖啡座外。'],
  'Wheelchair-accessible Montgomery County early voting center with poll workers at check-in tables and blue privacy voting booths.': ['Centro de votación anticipada del Condado de Montgomery accesible para sillas de ruedas, con trabajadores electorales en mesas de registro y cabinas azules.', 'Centre de vote anticipé du comté de Montgomery accessible en fauteuil roulant, avec des agents aux tables d’accueil et des isoloirs bleus.', '蒙哥马利县轮椅无障碍提前投票中心，工作人员在签到桌旁，设有蓝色隐私投票间。'],
  'Tenant protections, MPDU affordable housing, and residential permitting.': ['Protección para inquilinos, vivienda asequible MPDU y permisos residenciales.', 'Protection des locataires, logements abordables MPDU et permis résidentiels.', '租户保护、MPDU 可负担住房和住宅许可。'],
  'Families and neighbors walking along tree-lined sidewalks beside brick townhomes and gardens in Montgomery County.': ['Familias y vecinos caminan por aceras arboladas junto a casas de ladrillo y jardines en el Condado de Montgomery.', 'Familles et voisins marchant sur des trottoirs bordés d’arbres, le long de maisons en brique et de jardins du comté de Montgomery.', '家庭和邻居走在蒙哥马利县绿树成荫的人行道上，两旁是砖砌联排住宅和花园。'],
  'Community members participating in a Montgomery County public meeting and hearing.': ['Miembros de la comunidad participan en una reunión y audiencia pública del Condado de Montgomery.', 'Des habitants participent à une réunion et audition publique du comté de Montgomery.', '社区成员参加蒙哥马利县公开会议和听证会。'],
} satisfies TextTable;
