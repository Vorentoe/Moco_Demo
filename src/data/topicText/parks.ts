import type { TextTable } from './row.ts';

export const PARKS_TEXT = {
  // Top of page
  'Libraries, Parks & Recreation': ['Bibliotecas, parques y recreación', 'Bibliothèques, parcs et loisirs', '图书馆、公园与康乐'],
  'MCPL · Recreation · CUPF Community Spaces': ['MCPL · Recreación · Espacios comunitarios de CUPF', 'MCPL · Loisirs · Espaces communautaires CUPF', 'MCPL · 康乐 · CUPF 社区空间'],
  'One place for Montgomery County Public Libraries, recreation and aquatic centers, senior programs, Rec Assist financial aid, and public school or community room permits.': [
    'Un solo lugar para las bibliotecas públicas del Condado de Montgomery, los centros recreativos y acuáticos, los programas para adultos mayores, la ayuda económica Rec Assist y los permisos para usar escuelas públicas o salones comunitarios.',
    'Un seul endroit pour les bibliothèques publiques du comté de Montgomery, les centres de loisirs et aquatiques, les programmes pour seniors, l’aide financière Rec Assist et les permis d’utilisation des écoles publiques ou des salles communautaires.',
    '在此集中了解蒙哥马利县公共图书馆、康乐和水上活动中心、长者项目、Rec Assist 经济援助，以及公立学校或社区活动室的使用许可。',
  ],
  'Library branches': ['Bibliotecas', 'Bibliothèques', '图书馆分馆'],
  'Parks & trails': ['Parques y senderos', 'Parcs et sentiers', '公园与步道'],
  'Rec fitness passes': ['Pases de gimnasio', 'Accès aux salles de sport', '健身通行证'],
  'Montgomery County Public Libraries and Parks': ['Bibliotecas públicas y parques del Condado de Montgomery', 'Bibliothèques publiques et parcs du comté de Montgomery', '蒙哥马利县公共图书馆和公园'],

  // Libraries
  '21 neighborhood branches with free library cards, zero overdue fines, eBooks & audiobooks, free Wi-Fi hotspots, Chromebooks, study rooms, and ESOL conversation clubs.': [
    '21 bibliotecas de barrio con tarjetas gratuitas, sin multas por retraso, libros electrónicos y audiolibros, puntos de acceso Wi-Fi gratuitos, Chromebooks, salas de estudio y clubes de conversación ESOL.',
    '21 bibliothèques de quartier avec carte gratuite, aucune amende de retard, livres numériques et audio, bornes Wi-Fi gratuites, Chromebooks, salles d’étude et clubs de conversation ESOL.',
    '21 家社区分馆，提供免费借书证、免逾期罚款、电子书和有声书、免费 Wi-Fi 热点、Chromebook、自习室和 ESOL 会话俱乐部。',
  ],
  'Digital cards issued instantly online': ['Tarjetas digitales al instante en línea', 'Carte numérique obtenue immédiatement en ligne', '在线即时领取电子借书证'],
  'Accessible print, Braille & audio materials': ['Materiales impresos accesibles, en braille y en audio', 'Documents imprimés accessibles, en braille et audio', '无障碍印刷、盲文和音频资料'],
  'Free printing & job-search computers': ['Impresión gratuita y computadoras para buscar empleo', 'Impression gratuite et ordinateurs pour la recherche d’emploi', '免费打印和求职电脑'],
  'Explore MCPL branches': ['Ver las bibliotecas de MCPL', 'Voir les bibliothèques MCPL', '浏览 MCPL 分馆'],

  // Recreation
  'Recreation, Pools & Senior Centers': ['Recreación, piscinas y centros para adultos mayores', 'Loisirs, piscines et centres pour seniors', '康乐、泳池与老年中心'],
  'Free fitness room passes for county residents, indoor & outdoor aquatic centers, youth camps, senior nutrition/wellness centers, and Rec Assist fee scholarships.': [
    'Pases gratuitos de gimnasio para residentes del condado, centros acuáticos cubiertos y al aire libre, campamentos juveniles, centros de nutrición y bienestar para adultos mayores y becas Rec Assist.',
    'Accès gratuit aux salles de sport pour les résidents du comté, centres aquatiques couverts et en plein air, camps pour jeunes, centres de nutrition et de bien-être pour seniors et bourses Rec Assist.',
    '为县居民提供免费健身房通行证、室内外水上活动中心、青少年营、长者营养/健康中心和 Rec Assist 费用补助。',
  ],
  'Free county rec center fitness passes': ['Pases gratuitos de gimnasio en los centros recreativos del condado', 'Accès gratuit aux salles de sport des centres de loisirs du comté', '免费县康乐中心健身通行证'],
  'Adaptive & therapeutic recreation programs': ['Programas de recreación adaptada y terapéutica', 'Programmes de loisirs adaptés et thérapeutiques', '适应性和治疗性康乐项目'],
  'Rec Assist financial scholarships available': ['Becas Rec Assist disponibles', 'Bourses Rec Assist disponibles', '可申请 Rec Assist 费用补助'],
  'Open Recreation directory': ['Abrir la página de Recreación', 'Ouvrir la page des Loisirs', '打开康乐部页面'],

  // Public spaces
  'Reserve Public Spaces (CUPF)': ['Reservar espacios públicos (CUPF)', 'Réserver un espace public (CUPF)', '预订公共场所 (CUPF)'],
  'Reserve public school gyms, auditoriums, classrooms, athletic fields, and library meeting rooms for youth leagues, civic associations, and community events.': [
    'Reserve gimnasios, auditorios, aulas y canchas de escuelas públicas, y salas de reuniones de bibliotecas, para ligas juveniles, asociaciones cívicas y eventos comunitarios.',
    'Réservez les gymnases, auditoriums, salles de classe et terrains de sport des écoles publiques, ainsi que les salles de réunion des bibliothèques, pour des ligues de jeunes, des associations et des événements locaux.',
    '为青少年联赛、公民协会和社区活动预订公立学校体育馆、礼堂、教室、运动场和图书馆会议室。',
  ],
  'Online ActiveMONTGOMERY reservations': ['Reservas en línea en ActiveMONTGOMERY', 'Réservation en ligne sur ActiveMONTGOMERY', 'ActiveMONTGOMERY 在线预订'],
  'Nonprofit & community fee tiers': ['Tarifas para organizaciones sin fines de lucro y comunitarias', 'Tarifs pour associations et groupes locaux', '非营利和社区团体分级收费'],
  'ADA-accessible facility filters': ['Filtros de instalaciones accesibles según la ADA', 'Filtres pour les installations accessibles (ADA)', 'ADA 无障碍设施筛选'],
  'Community Use (CUPF)': ['Uso comunitario (CUPF)', 'Usage communautaire (CUPF)', '社区使用 (CUPF)'],

  // Services and events
  'Popular Library & Recreation Services': ['Servicios populares de bibliotecas y recreación', 'Services populaires des bibliothèques et des loisirs', '热门图书馆与康乐服务'],
  'View steps & sign-up info': ['Ver pasos e inscripción', 'Voir les étapes et l’inscription', '查看步骤和报名信息'],
  'Upcoming Library & Recreation Events': ['Próximos eventos de bibliotecas y recreación', 'Prochains événements des bibliothèques et des loisirs', '即将举行的图书馆与康乐活动'],
  'See full events calendar': ['Ver el calendario completo de eventos', 'Voir le calendrier complet des événements', '查看完整活动日历'],

  // Parks and trails
  'Montgomery County Parks and Greenway Trails': ['Parques y senderos verdes del Condado de Montgomery', 'Parcs et voies vertes du comté de Montgomery', '蒙哥马利县公园与绿道'],
  'Montgomery Parks & Inclusive Recreation': ['Montgomery Parks y recreación inclusiva', 'Montgomery Parks et loisirs inclusifs', 'Montgomery Parks 与包容性康乐'],
  'Paved Greenways, Playgrounds & Accessible Outdoor Spaces': ['Senderos pavimentados, áreas de juego y espacios accesibles al aire libre', 'Voies vertes goudronnées, aires de jeux et espaces extérieurs accessibles', '铺装绿道、游乐场与无障碍户外空间'],
  'Explore 270+ miles of paved and natural-surface trails, sensory-inclusive playgrounds, nature centers, and therapeutic recreation programs across the county. Request ASL interpretation or adaptive equipment at least 2 weeks ahead when possible.': [
    'Explore más de 270 millas de senderos pavimentados y naturales, áreas de juego con inclusión sensorial, centros de naturaleza y programas de recreación terapéutica en todo el condado. Si puede, solicite interpretación en ASL o equipo adaptado con al menos 2 semanas de anticipación.',
    'Découvrez plus de 270 miles de sentiers goudronnés et naturels, des aires de jeux sensorielles inclusives, des centres nature et des loisirs thérapeutiques dans tout le comté. Si possible, demandez un interprète en ASL ou du matériel adapté au moins 2 semaines à l’avance.',
    '探索全县 270 多英里的铺装和天然步道、感官包容性游乐场、自然中心和治疗性康乐项目。如有可能，请至少提前 2 周申请 ASL 手语翻译或适应性设备。',
  ],
  'Browse Recreation programs': ['Ver programas de Recreación', 'Voir les programmes de loisirs', '浏览康乐项目'],
} satisfies TextTable;
