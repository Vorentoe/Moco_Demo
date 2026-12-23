import type { TextTable } from './row.ts';

export const TRANSIT_TEXT = {
  // Top of page
  'Transit, Ride On & Roads': ['Transporte, Ride On y calles', 'Transports, Ride On et routes', '公交、Ride On 与道路'],
  'Department of Transportation (MCDOT)': ['Departamento de Transporte (MCDOT)', 'Service des transports (MCDOT)', '交通部 (MCDOT)'],
  'Plan accessible bus trips on Ride On and Flash BRT, check public parking garages, and report potholes, streetlights, or winter road issues directly to MCDOT.': [
    'Planifique viajes accesibles en Ride On y Flash BRT, consulte los estacionamientos públicos y reporte baches, alumbrado o problemas de invierno en las calles directamente a MCDOT.',
    'Planifiez des trajets accessibles avec Ride On et Flash BRT, consultez les parkings publics et signalez au MCDOT les nids-de-poule, les lampadaires en panne ou les problèmes de voirie en hiver.',
    '规划 Ride On 和 Flash BRT 的无障碍公交行程，查询公共停车楼，并直接向 MCDOT 报告路面坑洞、路灯故障或冬季道路问题。',
  ],
  'Ride On & Flash fare': ['Tarifa de Ride On y Flash', 'Tarif Ride On et Flash', 'Ride On 和 Flash 票价'],
  'Who rides free': ['Quién viaja gratis', 'Qui voyage gratuitement', '谁可免费乘车'],
  Everyone: ['Todos', 'Tout le monde', '所有人'],
  'Accessible routes': ['Rutas accesibles', 'Lignes accessibles', '无障碍路线'],
  'Rapid corridor': ['Corredor rápido', 'Ligne rapide', '快速走廊'],
  'Report a road issue': ['Reportar un problema en la calle', 'Signaler un problème de voirie', '报告道路问题'],
  'Full MCDOT directory': ['Directorio completo de MCDOT', 'Annuaire complet du MCDOT', 'MCDOT 完整目录'],
  'Montgomery County Ride On Transit': ['Transporte Ride On del Condado de Montgomery', 'Transports Ride On du comté de Montgomery', '蒙哥马利县 Ride On 公交'],

  // Bus routes and parking
  'Find a bus route or parking': ['Encuentre una ruta de autobús o estacionamiento', 'Trouver une ligne de bus ou un parking', '查找公交路线或停车场'],
  'Ride On routes and schedules': ['Rutas y horarios de Ride On', 'Lignes et horaires Ride On', 'Ride On 路线和时刻表'],
  'Find where a Ride On bus stops, which days it runs, and its timetable.': ['Consulte dónde para un autobús Ride On, qué días circula y su horario.', 'Trouvez les arrêts d’un bus Ride On, ses jours de circulation et ses horaires.', '查询 Ride On 公交的停靠站、运行日期和时刻表。'],
  'County parking garages and lots': ['Estacionamientos del condado', 'Parkings du comté', '县属停车楼和停车场'],
  'Find the address, rates, paid hours, and accessible spaces for county parking.': ['Consulte la dirección, las tarifas, el horario de pago y los espacios accesibles de los estacionamientos del condado.', 'Trouvez l’adresse, les tarifs, les heures payantes et les places accessibles des parkings du comté.', '查询县属停车场的地址、费率、收费时段和无障碍车位。'],

  // Programs
  'Transit, Parking & Safer Streets': ['Transporte, estacionamiento y calles más seguras', 'Transports, stationnement et rues plus sûres', '公交、停车与更安全的街道'],
  'Core MCDOT transportation programs serving commuters, cyclists, pedestrians, and neighborhood drivers.': ['Principales programas de MCDOT para pasajeros, ciclistas, peatones y conductores.', 'Principaux programmes du MCDOT pour les usagers, cyclistes, piétons et automobilistes.', 'MCDOT 为通勤者、骑行者、行人和社区驾驶者提供的主要交通项目。'],
  'Ride On Bus, Flex & Call-n-Ride': ['Autobús Ride On, Flex y Call-n-Ride', 'Bus Ride On, Flex et Call-n-Ride', 'Ride On 公交、Flex 与 Call-n-Ride'],
  '80+ routes · Accessible low-floor fleet': ['Más de 80 rutas · Autobuses accesibles de piso bajo', 'Plus de 80 lignes · Bus accessibles à plancher bas', '80 多条路线 · 无障碍低地板车队'],
  'Every Ride On bus is wheelchair accessible with kneeling ramps and audio-visual stop announcements. Ride On, Flex, and Flash are free for everyone, with no card needed. Metrobus still charges a fare, but youth, seniors 65+, and riders with disabilities can ride select Metrobus routes free by tapping an eligible SmarTrip card.': [
    'Todos los autobuses Ride On son accesibles para sillas de ruedas, con rampas y anuncios de paradas visuales y sonoros. Ride On, Flex y Flash son gratis para todos, sin tarjeta. Metrobus sí cobra, pero los jóvenes, las personas de 65 años o más y las personas con discapacidad pueden viajar gratis en algunas rutas de Metrobus si pasan una tarjeta SmarTrip válida por el lector.',
    'Tous les bus Ride On sont accessibles en fauteuil roulant, avec rampe et annonces sonores et visuelles des arrêts. Ride On, Flex et Flash sont gratuits pour tous, sans carte. Metrobus reste payant, mais les jeunes, les personnes de 65 ans et plus et les personnes handicapées peuvent voyager gratuitement sur certaines lignes Metrobus en validant une carte SmarTrip admissible.',
    '所有 Ride On 公交车均可供轮椅使用，配有坡道以及语音和视觉报站。Ride On、Flex 和 Flash 对所有人免费，无需乘车卡。Metrobus 仍需付费，但青少年、65 岁及以上长者和残障乘客刷符合条件的 SmarTrip 卡，可免费乘坐部分 Metrobus 路线。',
  ],
  'Ask about SmarTrip cards or Call-n-Ride': ['Preguntar por las tarjetas SmarTrip o Call-n-Ride', 'Se renseigner sur les cartes SmarTrip ou Call-n-Ride', '咨询 SmarTrip 卡或 Call-n-Ride'],
  'Public Parking Garages & EV Charging': ['Estacionamientos públicos y carga de autos eléctricos', 'Parkings publics et recharge électrique', '公共停车楼与电动车充电'],
  'County-operated garages offer hourly pay-by-plate kiosks, monthly commuter permits, ground-level EV charging stations, bike lockers, and free parking on Sundays and County holidays.': [
    'Los estacionamientos del condado ofrecen quioscos de pago por hora con número de placa, permisos mensuales, cargadores para autos eléctricos en la planta baja, casilleros para bicicletas y estacionamiento gratis los domingos y feriados del condado.',
    'Les parkings du comté proposent des bornes de paiement à l’heure par plaque, des abonnements mensuels, des bornes de recharge au rez-de-chaussée, des casiers à vélos et le stationnement gratuit les dimanches et jours fériés du comté.',
    '县属停车楼提供按车牌计时付费机、通勤月票、地面层电动车充电站和自行车储存柜，周日和县政府假日免费停车。',
  ],
  'Parking permit & citation help': ['Ayuda con permisos y multas de estacionamiento', 'Aide pour les permis et contraventions de stationnement', '停车许可和罚单协助'],
  'Vision Zero, Bikeways & Safe Crosswalks': ['Vision Zero, ciclovías y cruces seguros', 'Vision Zero, pistes cyclables et passages piétons sûrs', 'Vision Zero、自行车道与安全人行横道'],
  'Protected bike lanes · Traffic calming': ['Carriles bici protegidos · Reducción de velocidad', 'Pistes cyclables protégées · Ralentissement du trafic', '受保护的自行车道 · 交通减速措施'],
  'MCDOT builds separated bikeways, high-visibility pedestrian crossings, Safe Routes to School improvements, and neighborhood speed studies to eliminate severe roadway injuries.': [
    'MCDOT construye ciclovías separadas y cruces peatonales muy visibles, mejora las rutas seguras a la escuela y estudia la velocidad en los vecindarios para eliminar las lesiones graves en las calles.',
    'Le MCDOT aménage des pistes cyclables séparées et des passages piétons bien visibles, améliore les trajets vers l’école et étudie la vitesse dans les quartiers afin d’éliminer les blessures graves sur la route.',
    'MCDOT 建设隔离自行车道和醒目的行人过街设施，改善安全上学路线，并开展社区车速研究，以消除严重道路伤害。',
  ],
  'Request traffic calming or crosswalk study': ['Solicitar reducción de velocidad o estudio de un cruce', 'Demander un ralentissement du trafic ou l’étude d’un passage piéton', '申请交通减速措施或人行横道研究'],

  // Flash BRT
  'Bus Rapid Transit · US 29 / Colesville Road': ['Autobús rápido · US 29 / Colesville Road', 'Bus rapide · US 29 / Colesville Road', '快速公交 · US 29 / Colesville Road'],
  'Flash BRT Corridor at a Glance': ['El corredor Flash BRT de un vistazo', 'La ligne Flash BRT en bref', 'Flash BRT 走廊概览'],
  'Level boarding at every station, real-time arrival displays, free onboard Wi-Fi, USB charging, and dedicated interior bike racks between Silver Spring and Burtonsville.': [
    'Acceso a nivel en todas las estaciones, pantallas con llegadas en tiempo real, Wi-Fi gratis a bordo, carga USB y soportes interiores para bicicletas entre Silver Spring y Burtonsville.',
    'Accès de plain-pied à chaque station, arrivées affichées en temps réel, Wi-Fi gratuit à bord, recharge USB et supports à vélos intérieurs entre Silver Spring et Burtonsville.',
    'Silver Spring 与 Burtonsville 之间，每站均可水平上车，设有实时到站显示、免费车载 Wi-Fi、USB 充电和车内自行车架。',
  ],
  'Ask about Flash schedules': ['Preguntar por los horarios de Flash', 'Se renseigner sur les horaires Flash', '咨询 Flash 时刻表'],
  'US 29 Flash BRT major corridor stations': ['Estaciones principales del corredor Flash BRT de la US 29', 'Principales stations de la ligne Flash BRT de l’US 29', 'US 29 Flash BRT 走廊主要车站'],
  'Orange Line serves Silver Spring ↔ Briggs Chaney daily; Blue Line extends peak service to Burtonsville Park & Ride. Flash is free for all riders.': [
    'La línea Orange circula todos los días entre Silver Spring ↔ Briggs Chaney; la línea Blue llega hasta Burtonsville Park & Ride en horas pico. Flash es gratis para todos.',
    'La ligne Orange relie Silver Spring ↔ Briggs Chaney tous les jours ; la ligne Blue va jusqu’à Burtonsville Park & Ride aux heures de pointe. Flash est gratuit pour tous.',
    'Orange 线每日往返 Silver Spring ↔ Briggs Chaney；Blue 线在高峰时段延伸至 Burtonsville Park & Ride。Flash 对所有乘客免费。',
  ],

  // Parking districts
  'County Public Parking Districts': ['Zonas de estacionamiento público del condado', 'Zones de stationnement public du comté', '县公共停车区'],
  'Pay by license plate at kiosks or mobile apps. County garages are free on Sundays and County holidays.': ['Pague con su número de placa en los quioscos o en aplicaciones móviles. Los estacionamientos del condado son gratis los domingos y feriados del condado.', 'Payez avec votre plaque aux bornes ou sur application mobile. Les parkings du comté sont gratuits les dimanches et jours fériés du comté.', '可在付费机或手机应用上按车牌付费。县属停车楼在周日和县政府假日免费。'],
  '12+ County garages & lots (Woodmont, Waverly, Elm St)': ['Más de 12 estacionamientos del condado (Woodmont, Waverly, Elm St)', 'Plus de 12 parkings du comté (Woodmont, Waverly, Elm St)', '12 个以上县属停车楼和停车场（Woodmont、Waverly、Elm St）'],
  'Free Sundays & County holidays · Pay-by-plate mobile or kiosk': ['Gratis los domingos y feriados del condado · Pago por placa en el móvil o quiosco', 'Gratuit les dimanches et jours fériés du comté · Paiement par plaque sur mobile ou à la borne', '周日和县政府假日免费 · 手机或付费机按车牌付费'],
  'Level 2 EV chargers & ADA van spaces on ground/lower decks': ['Cargadores de nivel 2 y espacios ADA para camionetas en los pisos inferiores', 'Bornes de recharge de niveau 2 et places ADA pour fourgonnettes aux niveaux inférieurs', '地面层及下层设有 2 级电动车充电桩和 ADA 厢式车车位'],
  'Town Square, Wayne Ave, Bonifant & Cameron St garages': ['Estacionamientos Town Square, Wayne Ave, Bonifant y Cameron St', 'Parkings Town Square, Wayne Ave, Bonifant et Cameron St', 'Town Square、Wayne Ave、Bonifant 和 Cameron St 停车楼'],
  'Free Saturdays, Sundays & County holidays in most County garages': ['Gratis los sábados, domingos y feriados del condado en la mayoría de los estacionamientos', 'Gratuit les samedis, dimanches et jours fériés du comté dans la plupart des parkings', '大多数县属停车楼周六、周日和县政府假日免费'],
  'Direct covered walkways to Civic Building, AFI & Metro': ['Pasarelas techadas directas al Civic Building, AFI y Metro', 'Passages couverts directs vers le Civic Building, l’AFI et le métro', '有顶通道直达 Civic Building、AFI 和地铁'],
  'Amherst Garage, Reedie Dr & Wheaton Marketplace lots': ['Estacionamientos Amherst Garage, Reedie Dr y Wheaton Marketplace', 'Parkings Amherst Garage, Reedie Dr et Wheaton Marketplace', 'Amherst Garage、Reedie Dr 和 Wheaton Marketplace 停车场'],
  'Free Sundays & County holidays · Affordable monthly commuter permits': ['Gratis los domingos y feriados del condado · Permisos mensuales económicos', 'Gratuit les dimanches et jours fériés du comté · Abonnements mensuels abordables', '周日和县政府假日免费 · 实惠的通勤月票'],
  'Adjacent to Wheaton Metro, DPS & Mid-County Regional Center': ['Junto al Metro de Wheaton, DPS y el Mid-County Regional Center', 'À côté du métro de Wheaton, du DPS et du Mid-County Regional Center', '毗邻 Wheaton 地铁站、DPS 和 Mid-County Regional Center'],

  // Road problems
  'Report Street, Sidewalk & Signal Issues': ['Reporte problemas de calles, aceras y semáforos', 'Signaler un problème de rue, de trottoir ou de feu', '报告街道、人行道和信号灯问题'],
  'Choose a problem to find the county’s own request page or the number to call.': ['Elija un problema para encontrar la página de solicitud del condado o el número al que llamar.', 'Choisissez un problème pour trouver la page de demande du comté ou le numéro à appeler.', '选择一个问题，查找县政府的申请页面或应拨打的电话。'],
  'Report a Pothole or Road Damage': ['Reportar un bache o daño en la calle', 'Signaler un nid-de-poule ou une route abîmée', '报告路面坑洞或道路损坏'],
  'County-maintained streets inspected and patched by DOT Highway Services.': ['El servicio de carreteras de DOT inspecciona y repara las calles que mantiene el condado.', 'Le service des routes du DOT inspecte et répare les rues entretenues par le comté.', '由 DOT 公路服务处检查和修补县政府养护的街道。'],
  'Broken Streetlight or Traffic Signal': ['Alumbrado o semáforo dañado', 'Lampadaire ou feu en panne', '路灯或交通信号灯故障'],
  'Report dark streetlights, flashing signals, or damaged pedestrian crosswalk signs.': ['Reporte luces apagadas, semáforos intermitentes o señales de cruce peatonal dañadas.', 'Signalez un lampadaire éteint, un feu clignotant ou un panneau de passage piéton abîmé.', '报告路灯不亮、信号灯闪烁或人行横道标志损坏。'],
  'Sidewalk Repair & ADA Curb Ramp': ['Reparación de aceras y rampas ADA', 'Réparation de trottoir et rampe ADA', '人行道维修与 ADA 路缘坡道'],
  'Report a broken sidewalk or ask about a curb ramp.': ['Reporte una acera rota o pregunte por una rampa.', 'Signalez un trottoir cassé ou renseignez-vous sur une rampe.', '报告人行道破损或咨询路缘坡道。'],
  'Snow Plowing & Residential Street Clearing': ['Retiro de nieve en calles residenciales', 'Déneigement des rues résidentielles', '扫雪与住宅街道清理'],
  'Ask about a county road that has not been plowed after a storm.': ['Pregunte por una calle del condado de la que no se ha retirado la nieve tras una tormenta.', 'Renseignez-vous sur une route du comté non déneigée après une tempête.', '咨询暴风雪后尚未清雪的县属道路。'],
  'How to report it': ['Cómo reportarlo', 'Comment le signaler', '如何报告'],
  'Step-by-Step Transit & Road Services': ['Servicios de transporte y calles, paso a paso', 'Services de transport et de voirie, étape par étape', '公交与道路服务分步指南'],

  // Bottom strip
  'Safer Streets & Crosswalks': ['Calles y cruces más seguros', 'Rues et passages piétons plus sûrs', '更安全的街道和人行横道'],
  'Request neighborhood traffic calming, speed studies, or Safe Routes to School reviews.': ['Solicite medidas para reducir la velocidad en su vecindario, estudios de velocidad o revisiones de rutas seguras a la escuela.', 'Demandez un ralentissement du trafic dans votre quartier, une étude de vitesse ou un examen des trajets vers l’école.', '申请社区交通减速措施、车速研究或安全上学路线审查。'],
  'Commuter Services': ['Servicios para pasajeros habituales', 'Services aux usagers quotidiens', '通勤服务'],
  'Bikeways & Bikeshare': ['Ciclovías y bicicletas compartidas', 'Pistes cyclables et vélos en libre-service', '自行车道与共享单车'],
  'Capital Bikeshare stations, protected bike lanes, and employer transit benefit guidance.': ['Estaciones de Capital Bikeshare, carriles bici protegidos y orientación sobre beneficios de transporte del empleador.', 'Stations Capital Bikeshare, pistes cyclables protégées et conseils sur les aides au transport de l’employeur.', 'Capital Bikeshare 站点、受保护的自行车道和雇主交通福利指导。'],
  'Ride On Transit Info': ['Información de Ride On', 'Infos Ride On', 'Ride On 公交信息'],
  'Call 311 for Route Help': ['Llame al 311 para ayuda con las rutas', 'Appelez le 311 pour trouver votre trajet', '拨打 311 获取路线帮助'],
  'MC311 transit agents help plan trips in 150+ languages at 311 or 240-777-0311.': ['Los agentes del MC311 ayudan a planificar viajes en más de 150 idiomas en el 311 o el 240-777-0311.', 'Les agents du MC311 vous aident à planifier vos trajets dans plus de 150 langues au 311 ou au 240-777-0311.', 'MC311 公交服务人员可用 150 多种语言帮助您规划行程，请拨打 311 或 240-777-0311。'],
} satisfies TextTable;
