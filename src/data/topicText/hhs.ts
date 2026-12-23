import type { TextTable } from './row.ts';

export const HHS_TEXT = {
  // Top of page
  'Health & Human Services': ['Salud y Servicios Humanos', 'Santé et Services sociaux', '卫生与公众服务部'],
  'Jan 1, 2027 update:': ['Cambio del 1 de enero de 2027:', 'Changement au 1er janvier 2027 :', '2027 年 1 月 1 日更新：'],
  'New Medicaid work rules. No one loses Medicaid for them before July 1, 2027. Check if they apply to you': [
    'Nuevas reglas de trabajo de Medicaid. Nadie pierde Medicaid por ellas antes del 1 de julio de 2027. Vea si se aplican a usted',
    'Nouvelles règles de travail de Medicaid. Personne ne perd Medicaid à cause d’elles avant le 1er juillet 2027. Vérifiez si elles vous concernent',
    'Medicaid 新工作规定。2027 年 7 月 1 日之前，不会有人因此失去 Medicaid。查看这些规定是否适用于您',
  ],
  'Food, health coverage and help with bills': ['Alimentos, cobertura médica y ayuda con las facturas', 'Alimentation, couverture santé et aide pour les factures', '食品、医疗保险和账单援助'],
  'Find answers from Montgomery County and Maryland benefit guides—no sign-in required, nothing you enter is saved, and you can call 311 to talk to a person on weekdays.': [
    'Encuentre respuestas de las guías de beneficios del Condado de Montgomery y de Maryland. No tiene que iniciar sesión, no se guarda nada de lo que escriba y puede llamar al 311 de lunes a viernes para hablar con una persona.',
    'Trouvez des réponses tirées des guides d’aides du comté de Montgomery et du Maryland. Aucune connexion n’est requise, rien de ce que vous saisissez n’est enregistré, et vous pouvez appeler le 311 en semaine pour parler à quelqu’un.',
    '从蒙哥马利县和马里兰州的福利指南中查找答案。无需登录，不会保存您输入的任何内容，您也可以在工作日拨打 311 与工作人员交谈。',
  ],
  'On this page': ['En esta página', 'Sur cette page', '本页内容'],
  'What can I get?': ['¿Qué puedo recibir?', 'À quoi ai-je droit ?', '我能获得什么？'],
  'Apply or renew': ['Solicitar o renovar', 'Demander ou renouveler', '申请或续期'],
  'Talk to a person': ['Hablar con una persona', 'Parler à quelqu’un', '与工作人员交谈'],
  'Montgomery County Community Health and Family Resource Center': ['Centro comunitario de salud y recursos familiares del Condado de Montgomery', 'Centre communautaire de santé et de ressources familiales du comté de Montgomery', '蒙哥马利县社区健康与家庭资源中心'],

  // Answer search
  'Search benefit rules & answers already on this site': ['Busque reglas y respuestas sobre beneficios en este sitio', 'Rechercher les règles et réponses sur les aides présentes sur ce site', '搜索本网站上的福利规定和答案'],
  'Do the new Medicaid rules apply to me?': ['¿Se aplican a mí las nuevas reglas de Medicaid?', 'Les nouvelles règles de Medicaid me concernent-elles ?', 'Medicaid 新规定适用于我吗？'],
  'What counts toward 80 hours?': ['¿Qué cuenta para las 80 horas?', 'Qu’est-ce qui compte dans les 80 heures ?', '哪些活动可计入 80 小时？'],
  'Energy relief utility bill': ['Ayuda con la factura de energía', 'Aide pour la facture d’énergie', '能源账单援助'],
  'Find answer': ['Buscar respuesta', 'Trouver une réponse', '查找答案'],
  'No direct answer matched “{question}”. Try the Stay Covered check below or call 311 for live help in 150+ languages.': [
    'Ninguna respuesta coincide con “{question}”. Pruebe la verificación de Medicaid más abajo o llame al 311 para recibir ayuda en vivo en más de 150 idiomas.',
    'Aucune réponse ne correspond à « {question} ». Essayez la vérification Medicaid ci-dessous ou appelez le 311 pour une aide en direct dans plus de 150 langues.',
    '没有与“{question}”直接匹配的答案。请试用下方的 Medicaid 核查工具，或拨打 311 获取 150 多种语言的实时帮助。',
  ],
  'These answers are in English. Call 311 and ask for an interpreter.': ['Estas respuestas están en inglés. Llame al 311 y pida un intérprete.', 'Ces réponses sont en anglais. Appelez le 311 et demandez un interprète.', '以下答案为英文。请拨打 311 并要求提供口译。'],

  // Benefits list
  'Apply, renew or check a benefit': ['Solicitar, renovar o consultar un beneficio', 'Demander, renouveler ou vérifier une aide', '申请、续期或查询福利'],
  'Apply online': ['Solicite en línea', 'Demande en ligne', '在线申请'],
  'Monthly funds on an EBT card to buy groceries.': ['Fondos mensuales en una tarjeta EBT para comprar alimentos.', 'Une somme versée chaque mois sur une carte EBT pour acheter de la nourriture.', '每月向 EBT 卡存入资金，用于购买食品。'],
  'Apply for SNAP': ['Solicitar SNAP', 'Demander SNAP', '申请 SNAP'],
  'Health coverage (Medicaid)': ['Cobertura médica (Medicaid)', 'Couverture santé (Medicaid)', '医疗保险 (Medicaid)'],
  'Rules update Jan 1, 2027': ['Las reglas cambian el 1 de enero de 2027', 'Les règles changent le 1er janvier 2027', '规定于 2027 年 1 月 1 日更新'],
  'Free or low-cost health insurance for adults, children, and pregnant people. Adults will not lose Medicaid before July 1, 2027 over new work-reporting rules.': [
    'Seguro médico gratuito o de bajo costo para adultos, niños y personas embarazadas. Los adultos no perderán Medicaid antes del 1 de julio de 2027 por las nuevas reglas de reporte de trabajo.',
    'Assurance santé gratuite ou à faible coût pour les adultes, les enfants et les personnes enceintes. Les adultes ne perdront pas Medicaid avant le 1er juillet 2027 à cause des nouvelles règles de déclaration de travail.',
    '为成年人、儿童和孕妇提供免费或低价医疗保险。2027 年 7 月 1 日之前，成年人不会因新的工作申报规定而失去 Medicaid。',
  ],
  'Check Medicaid rules': ['Ver las reglas de Medicaid', 'Vérifier les règles de Medicaid', '查看 Medicaid 规定'],
  'Seasonal assistance': ['Ayuda de temporada', 'Aide saisonnière', '季节性援助'],
  'Helps income-eligible households lower winter heating and electric bills and avoid utility shutoffs.': [
    'Ayuda a los hogares que califican por sus ingresos a reducir las facturas de calefacción y electricidad en invierno y a evitar cortes de servicios.',
    'Aide les foyers admissibles selon leurs revenus à réduire leurs factures de chauffage et d’électricité en hiver et à éviter les coupures.',
    '帮助符合收入条件的家庭降低冬季取暖费和电费，避免断电或断供暖。',
  ],
  'See how to apply': ['Vea cómo solicitar', 'Voir comment faire la demande', '了解如何申请'],
  'WIC (Women, Infants & Children)': ['WIC (Mujeres, Bebés y Niños)', 'WIC (Femmes, nourrissons et enfants)', 'WIC（妇女、婴儿和儿童）'],
  'Nutrition support': ['Apoyo nutricional', 'Aide nutritionnelle', '营养支持'],
  'Supplemental healthy foods, nutrition counseling, and breastfeeding support for pregnant people, new parents, and children under 5.': [
    'Alimentos saludables complementarios, asesoría nutricional y apoyo para la lactancia para personas embarazadas, padres recientes y niños menores de 5 años.',
    'Aliments sains complémentaires, conseils nutritionnels et soutien à l’allaitement pour les personnes enceintes, les jeunes parents et les enfants de moins de 5 ans.',
    '为孕妇、新手父母和 5 岁以下儿童提供补充健康食品、营养咨询和母乳喂养支持。',
  ],
  '24/7 Behavioral Health & Crisis Center': ['Centro de crisis y salud mental, 24 horas al día, 7 días a la semana', 'Centre de crise et de santé mentale, 24 h/24 et 7 j/7', '全天候行为健康与危机中心'],
  'Free · Confidential': ['Gratis · Confidencial', 'Gratuit · Confidentiel', '免费 · 保密'],
  'Immediate walk-in and phone support for mental health or substance-use crises—no appointment required.': [
    'Ayuda inmediata en persona y por teléfono en crisis de salud mental o de consumo de sustancias. No necesita cita.',
    'Aide immédiate sur place et par téléphone en cas de crise de santé mentale ou liée à la consommation de substances. Sans rendez-vous.',
    '为心理健康或药物滥用危机提供即时上门和电话支持，无需预约。',
  ],
  'Call 240-777-4000': ['Llamar al 240-777-4000', 'Appeler le 240-777-4000', '致电 240-777-4000'],
  'for {program} (opens in a new tab)': ['para {program} (se abre en una pestaña nueva)', 'pour {program} (s’ouvre dans un nouvel onglet)', '{program}（在新标签页中打开）'],

  // Contacts. Helpline names stay in English.
  'MC311 County Services': ['Servicios del condado MC311', 'Services du comté MC311', 'MC311 县政府服务'],
  'County benefits navigation and food assistance referrals. Mon–Fri, 7 AM–7 PM. Interpreters in 150+ languages. Press 2 for Spanish.': [
    'Orientación sobre beneficios del condado y referencias para ayuda alimentaria. Lunes a viernes, 7 AM–7 PM. Intérpretes en más de 150 idiomas. Presione 2 para español.',
    'Orientation vers les aides du comté et l’aide alimentaire. Du lundi au vendredi, de 7 h à 19 h. Interprètes dans plus de 150 langues. Appuyez sur 2 pour l’espagnol.',
    '县政府福利咨询和食品援助转介。周一至周五，上午 7 点至晚上 7 点。提供 150 多种语言的口译。西班牙语请按 2。',
  ],
  'Maryland DHS Customer Service (SNAP)': ['Atención al cliente del DHS de Maryland (SNAP)', 'Service client du DHS du Maryland (SNAP)', '马里兰州 DHS 客户服务 (SNAP)'],
  'State questions about SNAP applications, renewals, and work-reporting rules.': [
    'Preguntas al estado sobre solicitudes, renovaciones y reglas de reporte de trabajo de SNAP.',
    'Questions à l’État sur les demandes, les renouvellements et les règles de déclaration de travail de SNAP.',
    '向州政府咨询 SNAP 申请、续期和工作申报规定。',
  ],
  'Official state Medicaid Check-In and health plan enrollment in 200+ languages.': [
    'Medicaid Check-In oficial del estado e inscripción en planes de salud en más de 200 idiomas.',
    'Medicaid Check-In officiel de l’État et inscription aux régimes de santé dans plus de 200 langues.',
    '州政府官方 Medicaid Check-In 和健康计划注册，支持 200 多种语言。',
  ],
  'Help choosing or switching your Maryland Medicaid managed care health plan.': [
    'Ayuda para elegir o cambiar su plan de atención administrada de Medicaid de Maryland.',
    'Aide pour choisir votre régime de soins gérés Medicaid du Maryland ou en changer.',
    '帮助您选择或更换马里兰州 Medicaid 管理式医疗计划。',
  ],
  '24/7 confidential helpline to connect with local food pantries, shelters, and bill relief.': [
    'Línea de ayuda confidencial, las 24 horas, para encontrar despensas de alimentos, refugios y ayuda con facturas.',
    'Ligne d’aide confidentielle, 24 h/24 et 7 j/7, pour trouver des banques alimentaires, des hébergements et une aide pour les factures.',
    '全天候保密求助热线，帮您联系本地食品分发点、收容所和账单援助。',
  ],
  'Visit DHHS': ['Visite DHHS', 'Se rendre au DHHS', '前往 DHHS'],
  'Mon–Fri, 8:30 AM – 5:00 PM · TTY 301-251-4850': ['Lunes a viernes, 8:30 AM – 5:00 PM · TTY 301-251-4850', 'Du lundi au vendredi, de 8 h 30 à 17 h · TTY 301-251-4850', '周一至周五，上午 8:30 至下午 5:00 · TTY 301-251-4850'],
  'Open DHHS department page': ['Abrir la página de DHHS', 'Ouvrir la page du DHHS', '打开 DHHS 部门页面'],
} satisfies TextTable;
