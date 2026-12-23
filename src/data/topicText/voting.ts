import type { TextTable } from './row.ts';

export const VOTING_TEXT = {
  // Top of page
  'Elections & Voting': ['Elecciones y votación', 'Élections et vote', '选举与投票'],
  'Montgomery County Board of Elections': ['Junta Electoral del Condado de Montgomery', 'Commission électorale du comté de Montgomery', '蒙哥马利县选举委员会'],
  'Elections & Voting Hub': ['Centro de elecciones y votación', 'Espace élections et vote', '选举与投票中心'],
  'Register to vote, request a mail-in ballot, find ballot drop boxes and early voting centers, or apply to serve as a paid Montgomery County Election Judge.': [
    'Regístrese para votar, solicite una boleta por correo, encuentre buzones y centros de votación anticipada, o postúlese como juez electoral remunerado del Condado de Montgomery.',
    'Inscrivez-vous pour voter, demandez un bulletin par correspondance, trouvez les boîtes de dépôt et les centres de vote anticipé, ou postulez comme assesseur électoral rémunéré du comté de Montgomery.',
    '登记投票、申请邮寄选票、查找投票箱和提前投票中心，或申请担任蒙哥马利县有偿选举工作人员。',
  ],
  'Board of Elections office info': ['Información de la Junta Electoral', 'Infos sur la Commission électorale', '选举委员会办公室信息'],
  'Ask a voting question': ['Hacer una pregunta sobre la votación', 'Poser une question sur le vote', '咨询投票问题'],
  'Montgomery County Early Voting Center': ['Centro de votación anticipada del Condado de Montgomery', 'Centre de vote anticipé du comté de Montgomery', '蒙哥马利县提前投票中心'],

  // Checklist
  'Your 4-Step Voting Checklist': ['Su lista de 4 pasos para votar', 'Votre liste en 4 étapes pour voter', '您的 4 步投票清单'],
  'Step {step}': ['Paso {step}', 'Étape {step}', '第 {step} 步'],
  'Register or Check Your Voter Status': ['Regístrese o verifique su registro de votante', 'Inscrivez-vous ou vérifiez votre inscription', '登记或查询您的选民状态'],
  'Verify your current Maryland registration, party affiliation, and address online. Same-day voter registration is also available at Early Voting centers and Election Day polling places with proof of residency.': [
    'Verifique en línea su registro en Maryland, su afiliación partidaria y su dirección. También puede registrarse el mismo día en los centros de votación anticipada y en los lugares de votación el Día de las Elecciones con comprobante de residencia.',
    'Vérifiez en ligne votre inscription dans le Maryland, votre affiliation à un parti et votre adresse. Vous pouvez aussi vous inscrire le jour même dans les centres de vote anticipé et les bureaux de vote le jour de l’élection, avec un justificatif de domicile.',
    '在线核实您在马里兰州的登记信息、党派和地址。您也可凭居住证明在提前投票中心或选举日投票站当天登记。',
  ],
  'Maryland Voter Lookup (MD SBE)': ['Consulta de votantes de Maryland (MD SBE)', 'Recherche d’électeur du Maryland (MD SBE)', '马里兰州选民查询 (MD SBE)'],
  'Choose How You Want to Vote': ['Elija cómo quiere votar', 'Choisissez comment voter', '选择您的投票方式'],
  'Vote by mail-in ballot (request online or by form), visit any Montgomery County Early Voting center regardless of precinct, or vote in person on Election Day (7:00 AM – 8:00 PM).': [
    'Vote por correo (solicite la boleta en línea o con un formulario), vaya a cualquier centro de votación anticipada del Condado de Montgomery sin importar su distrito, o vote en persona el Día de las Elecciones (7:00 AM – 8:00 PM).',
    'Votez par correspondance (demande en ligne ou par formulaire), rendez-vous dans n’importe quel centre de vote anticipé du comté de Montgomery, quelle que soit votre circonscription, ou votez en personne le jour de l’élection (de 7 h à 20 h).',
    '通过邮寄选票投票（可在线或填表申请），前往蒙哥马利县任一提前投票中心（不限选区），或在选举日亲自投票（上午 7:00 至晚上 8:00）。',
  ],
  'Request Mail-In Ballot (MD SBE)': ['Solicitar boleta por correo (MD SBE)', 'Demander un bulletin par correspondance (MD SBE)', '申请邮寄选票 (MD SBE)'],
  'Find Your Polling Place or Ballot Drop Box': ['Encuentre su lugar de votación o un buzón de boletas', 'Trouvez votre bureau de vote ou une boîte de dépôt', '查找您的投票站或投票箱'],
  'Montgomery County installs 50+ secure, 24/7 video-monitored ballot drop boxes at libraries, recreation centers, and community colleges during every election cycle.': [
    'En cada ciclo electoral, el Condado de Montgomery instala más de 50 buzones seguros, vigilados por video las 24 horas, en bibliotecas, centros de recreación y colegios comunitarios.',
    'À chaque période électorale, le comté de Montgomery installe plus de 50 boîtes de dépôt sécurisées et surveillées par vidéo 24 h/24 dans des bibliothèques, centres de loisirs et établissements d’enseignement supérieur.',
    '每个选举周期，蒙哥马利县都会在图书馆、康乐中心和社区学院设置 50 多个全天候视频监控的安全投票箱。',
  ],
  'Official Polling Place Locator': ['Buscador oficial de lugares de votación', 'Recherche officielle de bureau de vote', '官方投票站查询'],
  'Accessible & Multilingual Voting Support': ['Ayuda accesible y multilingüe para votar', 'Aide au vote accessible et multilingue', '无障碍和多语言投票支持'],
  'Every voting center offers ballot marking devices with audio/high-contrast screens, curbside voting on request, and official Spanish-language election materials and bilingual election workers.': [
    'Todos los centros de votación ofrecen dispositivos para marcar la boleta con audio y pantallas de alto contraste, votación desde el vehículo si la solicita, materiales electorales oficiales en español y personal electoral bilingüe.',
    'Chaque centre de vote propose des appareils de vote avec audio et écran à fort contraste, le vote depuis votre véhicule sur demande, des documents officiels en espagnol et du personnel bilingue.',
    '每个投票中心都提供带音频和高对比度屏幕的选票标记设备、可应要求提供的路边投票、官方西班牙语选举材料以及双语选举工作人员。',
  ],
  'Request voting accommodation': ['Solicitar una adaptación para votar', 'Demander un aménagement pour voter', '申请投票便利措施'],

  // Election workers and office
  'Serve as a Paid Election Judge or Student Helper': ['Trabaje como juez electoral remunerado o ayudante estudiantil', 'Devenez assesseur électoral rémunéré ou élève bénévole', '担任有偿选举工作人员或学生助手'],
  'Montgomery County recruits thousands of registered voters—and high school students ages 16+ (earning SSL hours or a stipend)—to staff Early Voting centers and Election Day polling places. Bilingual speakers are especially needed.': [
    'El Condado de Montgomery recluta a miles de votantes registrados, y a estudiantes de secundaria de 16 años o más (que ganan horas SSL o un estipendio), para trabajar en los centros de votación anticipada y en los lugares de votación. Se necesitan especialmente personas bilingües.',
    'Le comté de Montgomery recrute des milliers d’électeurs inscrits, ainsi que des lycéens de 16 ans et plus (qui obtiennent des heures SSL ou une indemnité), pour les centres de vote anticipé et les bureaux de vote. Les personnes bilingues sont particulièrement recherchées.',
    '蒙哥马利县招募数千名已登记选民以及 16 岁以上的高中生（可获得 SSL 学时或津贴），在提前投票中心和选举日投票站工作。特别需要双语人士。',
  ],
  'Paid training plus daily stipend (or Student Service Learning hours)': ['Capacitación pagada y estipendio diario (u horas de aprendizaje-servicio estudiantil)', 'Formation rémunérée et indemnité journalière (ou heures de service scolaire)', '带薪培训和每日津贴（或学生服务学习学时）'],
  'Spanish, Chinese, Korean, French, Amharic & ASL volunteers encouraged': ['Se anima a participar a hablantes de español, chino, coreano, francés, amárico y ASL', 'Les personnes parlant espagnol, chinois, coréen, français, amharique ou ASL sont encouragées', '欢迎会说西班牙语、中文、韩语、法语、阿姆哈拉语和 ASL 的志愿者'],
  'Ask about becoming an Election Judge': ['Preguntar cómo ser juez electoral', 'Se renseigner pour devenir assesseur', '咨询如何成为选举工作人员'],
  'Board of Elections Office': ['Oficina de la Junta Electoral', 'Bureau de la Commission électorale', '选举委员会办公室'],
} satisfies TextTable;
