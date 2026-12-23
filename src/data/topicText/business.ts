import type { TextTable } from './row.ts';

export const BUSINESS_TEXT = {
  // Top of page
  'Businesses, Jobs & Bids': ['Negocios, empleos y licitaciones', 'Entreprises, emplois et appels d’offres', '商业、就业与招标'],
  'Business Center · Office of Procurement · Office of Human Resources': ['Centro de Negocios · Oficina de Adquisiciones · Oficina de Recursos Humanos', 'Centre d’affaires · Bureau des achats · Bureau des ressources humaines', '商业中心 · 采购办公室 · 人力资源办公室'],
  'Businesses, Jobs & County Contracts': ['Negocios, empleos y contratos del condado', 'Entreprises, emplois et marchés du comté', '商业、就业与县政府合同'],
  'Start or expand a business, apply for county grants, bid on open solicitations, or explore civil service careers in Montgomery County.': [
    'Abra o amplíe un negocio, solicite subvenciones del condado, participe en licitaciones abiertas o explore empleos públicos en el Condado de Montgomery.',
    'Créez ou développez une entreprise, demandez une subvention, répondez aux appels d’offres ouverts ou découvrez les emplois publics du comté de Montgomery.',
    '在蒙哥马利县创办或扩大企业、申请县政府补助金、参与公开招标，或了解公务员职业机会。',
  ],
  'Montgomery County Local Business Main Street': ['Calle principal con negocios locales del Condado de Montgomery', 'Rue commerçante du comté de Montgomery', '蒙哥马利县本地商业主街'],
  'Start or expand': ['Abrir o ampliar', 'Créer ou développer', '创办或扩大'],
  'Zoning, licenses, Business Center & MOVE grants': ['Zonificación, licencias, Centro de Negocios y subvenciones MOVE', 'Zonage, licences, Centre d’affaires et subventions MOVE', '分区、执照、商业中心和 MOVE 补助金'],
  'Bids & contracts': ['Licitaciones y contratos', 'Appels d’offres et contrats', '招标与合同'],
  'Open solicitations & Local Small Business Reserve': ['Licitaciones abiertas y reserva para pequeñas empresas locales', 'Appels d’offres ouverts et quota pour les petites entreprises locales', '公开招标和本地小企业保留计划'],
  'County jobs': ['Empleos del condado', 'Emplois au comté', '县政府工作'],
  'Careers, internships, benefits & ADA hiring help': ['Carreras, pasantías, beneficios y ayuda ADA para la contratación', 'Carrières, stages, avantages et aide ADA au recrutement', '职业、实习、福利和 ADA 招聘协助'],
  'Workforce help': ['Ayuda laboral', 'Aide à l’emploi', '就业帮助'],
  'WorkSource Montgomery training & employer support': ['Capacitación y apoyo a empleadores de WorkSource Montgomery', 'Formation et aide aux employeurs de WorkSource Montgomery', 'WorkSource Montgomery 培训和雇主支持'],

  // Programs. Program names stay in English, as they appear on signs and forms.
  'Business Support & Procurement Programs': ['Programas de apoyo a negocios y contratación', 'Programmes d’aide aux entreprises et marchés publics', '商业支持与采购项目'],
  'Official county offices and partner programs featured on montgomerycountymd.gov/businesses.': ['Oficinas oficiales del condado y programas asociados que figuran en montgomerycountymd.gov/businesses.', 'Bureaux officiels du comté et programmes partenaires présentés sur montgomerycountymd.gov/businesses.', 'montgomerycountymd.gov/businesses 上介绍的县政府办公室和合作项目。'],
  'Free bilingual counseling · Permitting help': ['Asesoría bilingüe gratuita · Ayuda con permisos', 'Conseil bilingue gratuit · Aide pour les permis', '免费双语咨询 · 许可协助'],
  'One-stop help to launch, relocate, or navigate county regulations, zoning, and small business resources.': ['Ayuda en un solo lugar para abrir o trasladar un negocio y entender las normas, la zonificación y los recursos para pequeñas empresas.', 'Une aide unique pour lancer ou déplacer une entreprise et comprendre les règles, le zonage et les ressources pour petites entreprises.', '一站式帮助您创办或搬迁企业，了解县政府法规、分区和小企业资源。'],
  'Request business counseling': ['Solicitar asesoría', 'Demander un conseil', '申请商业咨询'],
  'Commercial lease incentive': ['Incentivo para alquiler comercial', 'Aide au bail commercial', '商业租赁激励'],
  'Helps qualifying businesses and nonprofits expanding or relocating into vacant Montgomery County office space offset startup rent costs.': ['Ayuda a empresas y organizaciones sin fines de lucro que califican a cubrir parte del alquiler inicial al ampliarse o mudarse a oficinas vacías del Condado de Montgomery.', 'Aide les entreprises et associations admissibles qui s’agrandissent ou s’installent dans des bureaux vacants du comté de Montgomery à couvrir une partie des premiers loyers.', '帮助符合条件的企业和非营利组织在扩建或迁入蒙哥马利县空置办公场所时抵消部分初期租金。'],
  'Ask about MOVE grants': ['Preguntar por las subvenciones MOVE', 'Se renseigner sur les subventions MOVE', '咨询 MOVE 补助金'],
  'Open RFPs · Local Small Business Reserve (LSBRP)': ['Licitaciones abiertas · Reserva para pequeñas empresas locales (LSBRP)', 'Appels d’offres ouverts · Quota pour les petites entreprises locales (LSBRP)', '公开招标 · 本地小企业保留计划 (LSBRP)'],
  'Register as a county vendor, browse open solicitations and contract awards, and check Local Small Business Reserve eligibility.': ['Regístrese como proveedor del condado, consulte licitaciones abiertas y contratos adjudicados, y verifique si califica para la reserva de pequeñas empresas locales.', 'Inscrivez-vous comme fournisseur du comté, consultez les appels d’offres et les marchés attribués, et vérifiez si vous avez droit au quota pour petites entreprises locales.', '注册成为县政府供应商，浏览公开招标和中标结果，并查看是否符合本地小企业保留计划的资格。'],
  'Open Procurement office': ['Abrir la Oficina de Adquisiciones', 'Ouvrir le Bureau des achats', '打开采购办公室页面'],
  'Incubators & coworking': ['Incubadoras y espacios compartidos', 'Incubateurs et coworking', '孵化器与共享办公'],
  'Subsidized lab, office, and mentoring facilities supporting technology, life sciences, and minority-owned startups.': ['Laboratorios, oficinas y mentoría a precio reducido para empresas nuevas de tecnología, ciencias de la vida y de propietarios de minorías.', 'Laboratoires, bureaux et mentorat à prix réduit pour les jeunes entreprises de technologie, de sciences de la vie ou détenues par des minorités.', '为科技、生命科学和少数族裔创业企业提供有补贴的实验室、办公室和辅导设施。'],
  'Ask about incubators': ['Preguntar por las incubadoras', 'Se renseigner sur les incubateurs', '咨询孵化器'],
  'Hiring · Job fairs · Training': ['Contratación · Ferias de empleo · Capacitación', 'Recrutement · Salons de l’emploi · Formation', '招聘 · 招聘会 · 培训'],
  'Connects local employers with qualified talent and helps Montgomery County residents access free career coaching and job training.': ['Conecta a empleadores locales con personal calificado y ayuda a los residentes del Condado de Montgomery a recibir orientación laboral y capacitación gratuitas.', 'Met en relation les employeurs locaux et des candidats qualifiés, et aide les résidents du comté de Montgomery à obtenir un accompagnement professionnel et des formations gratuits.', '为本地雇主联系合格人才，并帮助蒙哥马利县居民获得免费职业辅导和工作培训。'],
  'Request workforce referral': ['Solicitar una referencia laboral', 'Demander une orientation vers l’emploi', '申请就业转介'],
  'Business retention & relocation': ['Permanencia y traslado de empresas', 'Maintien et implantation d’entreprises', '企业留驻与迁入'],
  'Official public-private economic development partner assisting major employers, bioscience firms, and headquarters relocating to the county.': ['Socio público-privado oficial de desarrollo económico que ayuda a grandes empleadores, empresas de biociencias y sedes que se trasladan al condado.', 'Partenaire public-privé officiel du développement économique, qui aide les grands employeurs, les entreprises de biosciences et les sièges sociaux à s’implanter dans le comté.', '官方公私合作经济发展机构，协助大型雇主、生物科学公司和迁入本县的企业总部。'],
  'Connect with economic dev.': ['Contactar a desarrollo económico', 'Contacter le développement économique', '联系经济发展机构'],

  // Permits, jobs and contacts
  'Permits, Licensing & County Careers': ['Permisos, licencias y empleos del condado', 'Permis, licences et emplois au comté', '许可、执照与县政府职业'],
  'Direct Office Contacts': ['Contacto directo con las oficinas', 'Contacts directs des bureaux', '办公室直接联系方式'],
  'Office of Procurement': ['Oficina de Adquisiciones', 'Bureau des achats', '采购办公室'],
  'Open OHR page': ['Abrir la página de OHR', 'Ouvrir la page de l’OHR', '打开 OHR 页面'],
  'Permitting Services (DPS)': ['Servicios de Permisos (DPS)', 'Service des permis (DPS)', '许可服务部 (DPS)'],
  'Dial 311 · 2425 Reedie Dr, Wheaton': ['Marque 311 · 2425 Reedie Dr, Wheaton', 'Composez le 311 · 2425 Reedie Dr, Wheaton', '拨打 311 · 2425 Reedie Dr, Wheaton'],
  'Open DPS page': ['Abrir la página de DPS', 'Ouvrir la page du DPS', '打开 DPS 页面'],
} satisfies TextTable;
