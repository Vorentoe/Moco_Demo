import type { LanguageCode } from '../types/county';
import { BUSINESS_TEXT } from './topicText/business.ts';
import { GOVERNMENT_TEXT } from './topicText/government.ts';
import { GUIDE_TEXT } from './topicText/guides.ts';
import { HHS_TEXT } from './topicText/hhs.ts';
import { HOLIDAY_TEXT } from './topicText/holidays.ts';
import { PARKS_TEXT } from './topicText/parks.ts';
import { REPORT_TEXT } from './topicText/report.ts';
import type { TextTable } from './topicText/row.ts';
import { SHARED_TOPIC_TEXT } from './topicText/shared.ts';
import { TRANSIT_TEXT } from './topicText/transit.ts';
import { VOTING_TEXT } from './topicText/voting.ts';

/**
 * Topic pages and their tools: English wording mapped to [Spanish, French, Chinese].
 * `tr` only accepts wording listed here, so a new English string cannot ship untranslated.
 * Drafted Dec 23, 2026 without a professional translator. Have a native speaker check it before launch.
 */
const HOUSING_AND_TOOLS_TEXT = {
  // Shared
  Home: ['Inicio', 'Accueil', '首页'],
  'Back to home': ['Volver al inicio', 'Retour à l’accueil', '返回首页'],
  Cancel: ['Cancelar', 'Annuler', '取消'],
  Start: ['Comenzar', 'Commencer', '开始'],
  'Start over': ['Empezar de nuevo', 'Recommencer', '重新开始'],
  'Not sure': ['No estoy seguro/a', 'Je ne sais pas', '不确定'],
  No: ['No', 'Non', '否'],
  '(opens in a new tab)': ['(se abre en una pestaña nueva)', '(s’ouvre dans un nouvel onglet)', '（在新标签页中打开）'],

  // Housing: top of page
  'Housing Support': ['Ayuda de vivienda', 'Aide au logement', '住房支持'],
  'Housing help': ['Ayuda de vivienda', 'Aide au logement', '住房帮助'],
  'Two county departments share this work: Housing and Community Affairs (DHCA) and Health and Human Services (HHS). Pick what is happening and we point you to the right office.': [
    'Dos departamentos del condado comparten este trabajo: Vivienda y Asuntos Comunitarios (DHCA) y Salud y Servicios Humanos (HHS). Elija lo que le sucede y le indicamos la oficina correcta.',
    'Deux services du comté se partagent ce travail : le Logement et les Affaires communautaires (DHCA) et la Santé et les Services sociaux (HHS). Choisissez votre situation et nous vous indiquons le bon bureau.',
    '这项工作由两个县政府部门共同负责：住房与社区事务部 (DHCA) 和卫生与公众服务部 (HHS)。请选择您的情况，我们会告诉您该联系哪个办公室。',
  ],
  'Eviction notice or utility shutoff?': ['¿Aviso de desalojo o corte de servicios?', 'Avis d’expulsion ou coupure d’énergie ?', '收到驱逐通知或面临停水停电？'],
  'Call 311 or 240-777-0311, weekdays 7 AM to 7 PM. At any other time, call 211.': [
    'Llame al 311 o al 240-777-0311, de lunes a viernes de 7 AM a 7 PM. A cualquier otra hora, llame al 211.',
    'Appelez le 311 ou le 240-777-0311, du lundi au vendredi de 7 h à 19 h. En dehors de ces heures, appelez le 211.',
    '请在工作日上午 7 点至晚上 7 点拨打 311 或 240-777-0311。其他时间请拨打 211。',
  ],
  'See what to do about an eviction': ['Qué hacer ante un desalojo', 'Que faire en cas d’expulsion', '了解如何应对驱逐'],
  'Health and Human Services office': ['Oficina de Salud y Servicios Humanos', 'Bureau de la Santé et des Services sociaux', '卫生与公众服务部'],
  'I can’t pay rent': ['No puedo pagar el alquiler', 'Je ne peux pas payer mon loyer', '我付不起房租'],
  'What to do first and who to call.': ['Qué hacer primero y a quién llamar.', 'Que faire d’abord et qui appeler.', '首先该做什么、该联系谁。'],
  'Problem with my landlord': ['Problema con el propietario', 'Problème avec mon propriétaire', '与房东有纠纷'],
  'Rent increases, deposits, leases, evictions.': ['Aumentos de alquiler, depósitos, contratos, desalojos.', 'Hausses de loyer, dépôts de garantie, baux, expulsions.', '涨租、押金、租约、驱逐。'],
  'I need an affordable place': ['Necesito una vivienda asequible', 'Je cherche un logement abordable', '我需要可负担的住房'],
  'Income-restricted and rent-stabilized homes.': ['Viviendas con límite de ingresos o de alquiler estabilizado.', 'Logements sous condition de revenus ou à loyer encadré.', '有收入限制或租金稳定的住房。'],
  'Repairs or code problems': ['Reparaciones o problemas de código', 'Réparations ou problèmes de conformité', '维修或房屋违规问题'],
  'Find where to file, in the county or your city.': ['Sepa dónde presentar su queja, en el condado o en su ciudad.', 'Trouvez où déposer votre plainte, au comté ou dans votre ville.', '查找应向县政府还是所在城市投诉。'],

  // Housing: eviction
  'Eviction and rent emergencies': ['Desalojos y emergencias de alquiler', 'Expulsions et urgences de loyer', '驱逐与房租紧急情况'],
  'Facing eviction or can’t pay rent? Do this first': ['¿Enfrenta un desalojo o no puede pagar el alquiler? Haga esto primero', 'Menacé d’expulsion ou dans l’impossibilité de payer votre loyer ? Commencez ici', '面临驱逐或付不起房租？请先这样做'],
  'A landlord cannot evict you without a court order, and a sheriff or constable must be there.': [
    'Un propietario no puede desalojarle sin una orden judicial, y un sheriff o alguacil debe estar presente.',
    'Un propriétaire ne peut pas vous expulser sans décision de justice, et un shérif ou un constable doit être présent.',
    '没有法院命令，房东不能驱逐您；执行时必须有警长或法警在场。',
  ],
  'Call the county': ['Llame al condado', 'Appelez le comté', '联系县政府'],
  'Call 311 on weekdays, 7 AM to 7 PM, and say you are facing eviction. If you have a court judgment or a sheriff’s notice, you can also call Housing Stabilization Services at 240-777-4550 and leave a message. Phones close on county holidays.': [
    'Llame al 311 de lunes a viernes, de 7 AM a 7 PM, y diga que enfrenta un desalojo. Si tiene una sentencia judicial o un aviso del sheriff, también puede llamar a Housing Stabilization Services al 240-777-4550 y dejar un mensaje. No atienden en los feriados del condado.',
    'Appelez le 311 du lundi au vendredi, de 7 h à 19 h, et dites que vous êtes menacé d’expulsion. Si vous avez un jugement ou un avis du shérif, vous pouvez aussi appeler Housing Stabilization Services au 240-777-4550 et laisser un message. Fermé les jours fériés du comté.',
    '请在工作日上午 7 点至晚上 7 点拨打 311，说明您正面临驱逐。如果您已收到法院判决或警长通知，也可拨打 Housing Stabilization Services 电话 240-777-4550 并留言。县政府节假日不接听。',
  ],
  'Ask for a free lawyer': ['Pida un abogado gratis', 'Demandez un avocat gratuit', '申请免费律师'],
  'Call 211 and ask for Access to Counsel in Evictions, for tenants with lower incomes. You can also call the Maryland Court Help Center at 410-260-1392 on weekdays.': [
    'Llame al 211 y pregunte por Access to Counsel in Evictions, para inquilinos con ingresos bajos. También puede llamar al Maryland Court Help Center al 410-260-1392 de lunes a viernes.',
    'Appelez le 211 et demandez le programme Access to Counsel in Evictions, destiné aux locataires à faibles revenus. Vous pouvez aussi appeler le Maryland Court Help Center au 410-260-1392 en semaine.',
    '请拨打 211，询问面向低收入租户的 Access to Counsel in Evictions 项目。您也可以在工作日拨打 Maryland Court Help Center 电话 410-260-1392。',
  ],
  'Go to your court date': ['Vaya a su cita en la corte', 'Présentez-vous au tribunal', '按时出庭'],
  'If you miss it, the judge can rule against you.': ['Si no asiste, el juez puede fallar en su contra.', 'En votre absence, le juge peut statuer contre vous.', '如果缺席，法官可能会作出对您不利的判决。'],
  'Ask if paying can stop the eviction': ['Pregunte si pagar puede detener el desalojo', 'Demandez si un paiement peut arrêter l’expulsion', '询问付款能否阻止驱逐'],
  'If the case is only about unpaid rent, paying the full amount the court set, plus court costs, before the eviction usually stops it. This may not apply if you had three or more judgments in the past 12 months.': [
    'Si el caso es solo por alquiler impago, pagar antes del desalojo el monto total que fijó la corte, más los costos judiciales, normalmente lo detiene. Puede no aplicarse si tuvo tres o más sentencias en los últimos 12 meses.',
    'Si l’affaire porte uniquement sur des loyers impayés, payer avant l’expulsion la totalité du montant fixé par le tribunal, plus les frais de justice, l’arrête en général. Cela peut ne pas s’appliquer si vous avez eu trois jugements ou plus au cours des 12 derniers mois.',
    '如果案件仅涉及拖欠房租，在驱逐前付清法院确定的全部金额及诉讼费用，通常可以阻止驱逐。如果您在过去 12 个月内有三次或以上判决，则可能不适用。',
  ],
  'Have these ready': ['Tenga esto a mano', 'Préparez ces documents', '请准备以下材料'],
  'Photo ID for every adult': ['Identificación con foto de cada adulto', 'Pièce d’identité avec photo de chaque adulte', '每位成年人的带照片证件'],
  'Your lease': ['Su contrato de alquiler', 'Votre bail', '租约'],
  'Court papers or the sheriff’s notice': ['Documentos de la corte o el aviso del sheriff', 'Documents du tribunal ou avis du shérif', '法院文件或警长通知'],
  'Income and bank statements for the last 30 days': ['Comprobantes de ingresos y estados de cuenta de los últimos 30 días', 'Justificatifs de revenus et relevés bancaires des 30 derniers jours', '最近 30 天的收入证明和银行对账单'],
  'A record of rent paid and owed, from your landlord': ['Un registro del alquiler pagado y adeudado, de su propietario', 'Un relevé des loyers payés et dus, fourni par votre propriétaire', '房东提供的已付和欠付房租记录'],
  'Nights, weekends and holidays': ['Noches, fines de semana y feriados', 'Nuits, week-ends et jours fériés', '夜间、周末和节假日'],
  'These lines answer at any hour.': ['Estas líneas atienden a toda hora.', 'Ces lignes répondent à toute heure.', '以下电话全天候接听。'],
  '211 Maryland: find rent help and eviction legal help': ['211 Maryland: ayuda con el alquiler y ayuda legal por desalojo', '211 Maryland : aide au loyer et aide juridique en cas d’expulsion', '211 Maryland：查找房租援助和驱逐法律援助'],
  'County Crisis Center: if you are about to lose your home. It does not pay rent. Walk in at 1301 Piccard Drive, Rockville.': [
    'Centro de Crisis del condado: si está a punto de perder su hogar. No paga alquileres. También puede ir a 1301 Piccard Drive, Rockville.',
    'Centre de crise du comté : si vous êtes sur le point de perdre votre logement. Il ne paie pas les loyers. Accueil sans rendez-vous au 1301 Piccard Drive, Rockville.',
    '县危机中心：适用于即将失去住所的情况。该中心不代付房租。可直接前往 1301 Piccard Drive, Rockville。',
  ],
  'Homeless Information Line: shelter information': ['Línea de información para personas sin hogar: refugios', 'Ligne d’information sans-abri : hébergement', '无家可归者信息热线：收容所信息'],
  'In danger right now? Call 911.': ['¿Está en peligro ahora? Llame al 911.', 'En danger immédiat ? Appelez le 911.', '正处于危险中？请拨打 911。'],
  'County eviction help and who qualifies': ['Ayuda del condado por desalojo y quién califica', 'Aide du comté en cas d’expulsion et conditions', '县政府驱逐援助及申请资格'],
  'Maryland courts: tenant and eviction guide': ['Cortes de Maryland: guía sobre inquilinos y desalojos', 'Tribunaux du Maryland : guide sur les locataires et les expulsions', '马里兰州法院：租户与驱逐指南'],

  // Housing: complaint finder
  'Where to file · Tool': ['Dónde presentar la queja · Herramienta', 'Où déposer plainte · Outil', '投诉渠道 · 工具'],
  'Find the right place for your complaint': ['Encuentre el lugar correcto para su queja', 'Trouvez le bon endroit pour votre plainte', '查找合适的投诉渠道'],
  '4 quick questions · about 1 minute · nothing saved': ['4 preguntas rápidas · alrededor de 1 minuto · no se guarda nada', '4 questions rapides · environ 1 minute · rien n’est enregistré', '4 个简短问题 · 约 1 分钟 · 不保存任何信息'],
  'Repairs, rent, deposits, and evictions go to different offices, and Rockville, Gaithersburg, and Takoma Park run some of their own programs. Tell us what is happening and we list the steps in order.': [
    'Las reparaciones, el alquiler, los depósitos y los desalojos van a oficinas distintas, y Rockville, Gaithersburg y Takoma Park tienen algunos programas propios. Cuéntenos qué sucede y le damos los pasos en orden.',
    'Les réparations, les loyers, les dépôts de garantie et les expulsions relèvent de bureaux différents, et Rockville, Gaithersburg et Takoma Park gèrent certains de leurs propres programmes. Dites-nous ce qui se passe et nous listons les étapes dans l’ordre.',
    '维修、房租、押金和驱逐由不同办公室处理，Rockville、Gaithersburg 和 Takoma Park 也有各自的部分项目。请告诉我们您的情况，我们会按顺序列出步骤。',
  ],
  '1. What is the main problem?': ['1. ¿Cuál es el problema principal?', '1. Quel est le problème principal ?', '1. 主要问题是什么？'],
  'Repairs, heat, mold, pests, or safety hazards': ['Reparaciones, calefacción, moho, plagas o peligros', 'Réparations, chauffage, moisissures, nuisibles ou dangers', '维修、暖气、霉菌、虫害或安全隐患'],
  'Rent increase is too high': ['El aumento de alquiler es demasiado alto', 'La hausse de loyer est trop élevée', '房租涨幅过高'],
  'Security deposit, lease, or unlawful fee': ['Depósito, contrato o cargo ilegal', 'Dépôt de garantie, bail ou frais illégaux', '押金、租约或不合法收费'],
  'Eviction notice or court date': ['Aviso de desalojo o cita en la corte', 'Avis d’expulsion ou date d’audience', '驱逐通知或开庭日期'],
  'Discrimination or disability accommodation': ['Discriminación o adaptación por discapacidad', 'Discrimination ou aménagement pour handicap', '歧视或残障便利'],
  '2. Where is your home located?': ['2. ¿Dónde está su vivienda?', '2. Où se trouve votre logement ?', '2. 您的住处在哪里？'],
  'Outside those cities (Silver Spring, Bethesda, Wheaton, Germantown, etc.)': [
    'Fuera de esas ciudades (Silver Spring, Bethesda, Wheaton, Germantown, etc.)',
    'Hors de ces villes (Silver Spring, Bethesda, Wheaton, Germantown, etc.)',
    '不在上述城市内（Silver Spring、Bethesda、Wheaton、Germantown 等）',
  ],
  'City of Rockville': ['Ciudad de Rockville', 'Ville de Rockville', 'Rockville 市'],
  'City of Gaithersburg': ['Ciudad de Gaithersburg', 'Ville de Gaithersburg', 'Gaithersburg 市'],
  'City of Takoma Park': ['Ciudad de Takoma Park', 'Ville de Takoma Park', 'Takoma Park 市'],
  '3. What kind of home do you rent?': ['3. ¿Qué tipo de vivienda alquila?', '3. Quel type de logement louez-vous ?', '3. 您租住的是哪类住房？'],
  'Apartment or condo': ['Apartamento o condominio', 'Appartement ou copropriété', '公寓'],
  'House or townhouse': ['Casa o casa adosada', 'Maison ou maison mitoyenne', '独立屋或联排屋'],
  '4. I have already told my landlord in writing about this repair.': ['4. Ya avisé por escrito al propietario sobre esta reparación.', '4. J’ai déjà signalé cette réparation par écrit à mon propriétaire.', '4. 我已书面通知房东需要维修。'],
  'Show where to file': ['Ver dónde presentar la queja', 'Voir où déposer plainte', '查看投诉渠道'],
  'Recommended steps, in order': ['Pasos recomendados, en orden', 'Étapes recommandées, dans l’ordre', '建议步骤（按顺序）'],
  'How to contact the county about this': ['Cómo contactar al condado sobre esto', 'Comment contacter le comté à ce sujet', '如何就此联系县政府'],
  'Not legal advice.': ['No es asesoría legal.', 'Ceci n’est pas un avis juridique.', '本内容不构成法律意见。'],
  'Not sure where to complain?': ['¿No sabe dónde presentar su queja?', 'Vous ne savez pas où vous plaindre ?', '不确定向哪里投诉？'],
  'Repairs go to housing code inspectors, deposits and leases to Landlord-Tenant Affairs, and rent increases to Rent Stabilization. Rockville, Gaithersburg, and Takoma Park handle some of these themselves.': [
    'Las reparaciones van a los inspectores de vivienda; los depósitos y contratos, a Landlord-Tenant Affairs; y los aumentos, a Rent Stabilization. Rockville, Gaithersburg y Takoma Park se encargan de algunos de estos temas.',
    'Les réparations relèvent des inspecteurs du logement, les dépôts et les baux de Landlord-Tenant Affairs, et les hausses de loyer de Rent Stabilization. Rockville, Gaithersburg et Takoma Park traitent elles-mêmes certains de ces sujets.',
    '维修由住房检查员处理，押金和租约由 Landlord-Tenant Affairs 处理，涨租由 Rent Stabilization 处理。Rockville、Gaithersburg 和 Takoma Park 自行处理其中部分事务。',
  ],
  'Free mediation through DHCA Landlord-Tenant Affairs.': ['Mediación gratuita a través de DHCA Landlord-Tenant Affairs.', 'Médiation gratuite par DHCA Landlord-Tenant Affairs.', 'DHCA Landlord-Tenant Affairs 提供免费调解。'],
  'Urgent no-heat complaints receive expedited inspection.': ['Las quejas urgentes por falta de calefacción se inspeccionan con prioridad.', 'Les plaintes urgentes pour absence de chauffage sont inspectées en priorité.', '无暖气的紧急投诉会优先检查。'],
  '150+ languages supported when calling 311.': ['El 311 atiende en más de 150 idiomas.', 'Le 311 répond dans plus de 150 langues.', '拨打 311 可获得 150 多种语言的服务。'],

  // Housing: complaint steps
  'Call right away': ['Llame de inmediato', 'Appelez tout de suite', '立即致电'],
  '311 and Housing Stabilization Services': ['311 y Housing Stabilization Services', '311 et Housing Stabilization Services', '311 和 Housing Stabilization Services'],
  'Say you are facing eviction and ask about emergency rent help. At night, on weekends and on holidays, call 211.': [
    'Diga que enfrenta un desalojo y pregunte por la ayuda de emergencia para el alquiler. De noche, en fines de semana y feriados, llame al 211.',
    'Dites que vous êtes menacé d’expulsion et renseignez-vous sur l’aide d’urgence au loyer. La nuit, le week-end et les jours fériés, appelez le 211.',
    '请说明您正面临驱逐，并询问紧急房租援助。夜间、周末和节假日请拨打 211。',
  ],
  'Check your lease and court notice': ['Revise su contrato y el aviso de la corte', 'Vérifiez votre bail et l’avis du tribunal', '核对租约和法院通知'],
  'Check that you got proper written notice, and learn your rights before your court date.': ['Confirme que recibió el aviso escrito correcto y conozca sus derechos antes de su cita en la corte.', 'Vérifiez que vous avez reçu un avis écrit en règle et informez-vous de vos droits avant l’audience.', '请确认您收到了合规的书面通知，并在开庭前了解您的权利。'],
  'Tell your landlord in writing first': ['Primero avise por escrito al propietario', 'Prévenez d’abord votre propriétaire par écrit', '先书面通知房东'],
  'Written repair notice (keep a copy)': ['Aviso de reparación por escrito (guarde una copia)', 'Demande de réparation écrite (gardez une copie)', '书面维修通知（请保留副本）'],
  'Send a dated email or letter that describes the problem. If you have no heat or a safety hazard, skip to the next step.': [
    'Envíe un correo o una carta con fecha que describa el problema. Si no tiene calefacción o hay un peligro, pase al siguiente paso.',
    'Envoyez un e-mail ou une lettre datée décrivant le problème. En cas d’absence de chauffage ou de danger, passez à l’étape suivante.',
    '请发送注明日期的电子邮件或信件说明问题。如果没有暖气或存在安全隐患，请直接进行下一步。',
  ],
  'Keep photos, dates, and messages': ['Guarde fotos, fechas y mensajes', 'Conservez photos, dates et messages', '请保留照片、日期和信息记录'],
  'File with your city': ['Presente la queja en su ciudad', 'Déposez plainte auprès de votre ville', '向所在城市投诉'],
  'Rockville does its own housing inspections inside city limits.': ['Rockville hace sus propias inspecciones de vivienda dentro de la ciudad.', 'Rockville effectue ses propres inspections de logements dans la ville.', 'Rockville 在市区范围内自行进行住房检查。'],
  'Gaithersburg enforces its own rental standards inside city limits.': ['Gaithersburg aplica sus propias normas de alquiler dentro de la ciudad.', 'Gaithersburg applique ses propres normes locatives dans la ville.', 'Gaithersburg 在市区范围内执行自己的租赁标准。'],
  'Takoma Park manages its own rental licensing and housing inspections.': ['Takoma Park administra sus propias licencias de alquiler e inspecciones.', 'Takoma Park gère ses propres licences de location et inspections.', 'Takoma Park 自行管理租赁许可和住房检查。'],
  'Request a county inspection': ['Pida una inspección del condado', 'Demandez une inspection du comté', '申请县政府检查'],
  'County inspectors check heat, mold, pests, leaks, smoke alarms, and structural safety.': ['Los inspectores revisan calefacción, moho, plagas, fugas, detectores de humo y seguridad estructural.', 'Les inspecteurs vérifient le chauffage, les moisissures, les nuisibles, les fuites, les détecteurs de fumée et la solidité du bâtiment.', '检查员会检查暖气、霉菌、虫害、漏水、烟雾报警器和结构安全。'],
  'If it is still not fixed': ['Si aún no se resuelve', 'Si le problème persiste', '如果问题仍未解决'],
  'Check the Troubled or At-Risk Properties Report': ['Consulte el informe Troubled or At-Risk Properties', 'Consultez le rapport Troubled or At-Risk Properties', '查看 Troubled or At-Risk Properties 报告'],
  'Properties on this county list cannot raise rent until violations are cleared.': ['Las propiedades de esta lista no pueden subir el alquiler hasta corregir las infracciones.', 'Les immeubles de cette liste ne peuvent pas augmenter les loyers tant que les infractions ne sont pas corrigées.', '列入该名单的房产在纠正违规之前不得涨租。'],
  'Ask 311 about your building': ['Pregunte al 311 sobre su edificio', 'Renseignez-vous auprès du 311 sur votre immeuble', '请向 311 查询您的楼宇'],
  'Check your increase against the cap': ['Compare su aumento con el límite', 'Comparez votre hausse au plafond', '将涨幅与上限比较'],
  'Most licensed rentals at least 23 years old are capped at {cap}% through June 30, 2027. For newer or exempt homes, the voluntary guideline is {guideline}%.': [
    'La mayoría de los alquileres con licencia de al menos 23 años tienen un límite de {cap}% hasta el 30 de junio de 2027. Para viviendas más nuevas o exentas, la guía voluntaria es {guideline}%.',
    'La plupart des locations agréées d’au moins 23 ans sont plafonnées à {cap} % jusqu’au 30 juin 2027. Pour les logements plus récents ou exemptés, le taux indicatif est de {guideline} %.',
    '大多数楼龄至少 23 年的持牌出租房，在 2027 年 6 月 30 日前涨幅上限为 {cap}%。较新或豁免的住房，自愿指导标准为 {guideline}%。',
  ],
  'Check Takoma Park’s rent rules': ['Consulte las reglas de alquiler de Takoma Park', 'Consultez les règles de loyer de Takoma Park', '查看 Takoma Park 的租金规定'],
  'Takoma Park runs its own rent stabilization program.': ['Takoma Park tiene su propio programa de estabilización de alquileres.', 'Takoma Park gère son propre programme d’encadrement des loyers.', 'Takoma Park 有自己的租金稳定项目。'],
  'Ask for a written review if it is too high': ['Pida una revisión por escrito si es demasiado alto', 'Demandez un examen écrit si elle est trop élevée', '如涨幅过高，请申请书面审核'],
  'Bring your lease and the written rent increase notice.': ['Lleve su contrato y el aviso escrito del aumento.', 'Apportez votre bail et l’avis écrit d’augmentation.', '请携带租约和书面涨租通知。'],
  'Start free mediation': ['Inicie una mediación gratuita', 'Demandez une médiation gratuite', '申请免费调解'],
  'Handles deposit returns, lease disputes, unlawful fees, and renewal notices at no cost.': ['Atiende sin costo devoluciones de depósitos, disputas de contrato, cargos ilegales y avisos de renovación.', 'Traite gratuitement les restitutions de dépôt, les litiges de bail, les frais illégaux et les avis de renouvellement.', '免费处理押金退还、租约纠纷、不合法收费和续租通知。'],
  'Gather key paperwork': ['Reúna los documentos clave', 'Rassemblez les documents importants', '准备重要文件'],
  'Your complaint packet': ['Documentos para su queja', 'Votre dossier de plainte', '投诉材料'],
  'Keep your signed lease, move-in and move-out photos, deposit receipts, and written notices.': ['Guarde el contrato firmado, fotos de entrada y salida, recibos del depósito y avisos escritos.', 'Conservez le bail signé, les photos d’entrée et de sortie, les reçus de dépôt et les avis écrits.', '请保留已签租约、入住和搬出照片、押金收据和书面通知。'],
  'Report housing discrimination': ['Denuncie la discriminación en la vivienda', 'Signalez une discrimination au logement', '举报住房歧视'],
  'Investigates discrimination based on race, income source (such as vouchers), family status, or disability, and refusals to make reasonable accommodations.': [
    'Investiga la discriminación por raza, fuente de ingresos (como vales), situación familiar o discapacidad, y la negativa a hacer adaptaciones razonables.',
    'Enquête sur les discriminations liées à la race, à la source de revenus (comme les bons de logement), à la situation familiale ou au handicap, et sur les refus d’aménagement raisonnable.',
    '调查基于种族、收入来源（如住房券）、家庭状况或残障的歧视，以及拒绝提供合理便利的情况。',
  ],
  'Ask for accessibility or language help': ['Pida ayuda de accesibilidad o de idioma', 'Demandez une aide à l’accessibilité ou linguistique', '申请无障碍或语言协助'],
  'Ask for an interpreter, Braille, large print, or a relay call.': ['Pida un intérprete, Braille, letra grande o una llamada por relé.', 'Demandez un interprète, du braille, des gros caractères ou un appel relais.', '可申请口译、盲文、大字版或中继通话。'],

  // Housing: rent check
  'Rent stabilization · Tool': ['Estabilización de alquileres · Herramienta', 'Encadrement des loyers · Outil', '租金稳定 · 工具'],
  'Is my rent increase allowed?': ['¿Está permitido mi aumento de alquiler?', 'Mon augmentation de loyer est-elle autorisée ?', '我的房租涨幅是否合规？'],
  'Most licensed rentals at least 23 years old are rent-stabilized. Right now their rent can go up by {cap}% at most.': [
    'La mayoría de los alquileres con licencia de al menos 23 años están estabilizados. Actualmente pueden subir como máximo un {cap}%.',
    'La plupart des locations agréées d’au moins 23 ans sont soumises à l’encadrement. Actuellement, leur loyer peut augmenter de {cap} % au maximum.',
    '大多数楼龄至少 23 年的持牌出租房受租金稳定规定约束。目前其租金最多可上涨 {cap}%。',
  ],
  'This cap runs from July 1, 2026 to June 30, 2027 (2.2% inflation plus 3%). The yearly cap never exceeds 6%.': [
    'Este límite rige del 1 de julio de 2026 al 30 de junio de 2027 (2.2% de inflación más 3%). El límite anual nunca supera el 6%.',
    'Ce plafond s’applique du 1er juillet 2026 au 30 juin 2027 (2,2 % d’inflation plus 3 %). Le plafond annuel ne dépasse jamais 6 %.',
    '该上限适用于 2026 年 7 月 1 日至 2027 年 6 月 30 日（2.2% 通胀加 3%）。年度上限不超过 6%。',
  ],
  'Exempt homes are encouraged to follow the voluntary guideline, which is {guideline}% as of March 1, 2026.': [
    'Se recomienda que las viviendas exentas sigan la guía voluntaria, que es {guideline}% desde el 1 de marzo de 2026.',
    'Les logements exemptés sont encouragés à suivre le taux indicatif, soit {guideline} % depuis le 1er mars 2026.',
    '鼓励豁免住房遵循自愿指导标准，自 2026 年 3 月 1 日起为 {guideline}%。',
  ],
  'Landlords on the county’s Troubled or At-Risk Properties Report may not raise rent until they are off the list.': [
    'Los propietarios incluidos en el informe Troubled or At-Risk Properties del condado no pueden subir el alquiler hasta salir de la lista.',
    'Les propriétaires figurant dans le rapport Troubled or At-Risk Properties du comté ne peuvent pas augmenter le loyer tant qu’ils y figurent.',
    '列入县政府 Troubled or At-Risk Properties 报告的房东，在移出名单前不得涨租。',
  ],
  'Current monthly rent ($)': ['Alquiler mensual actual ($)', 'Loyer mensuel actuel ($)', '目前月租（美元）'],
  'Proposed new rent ($)': ['Nuevo alquiler propuesto ($)', 'Nouveau loyer proposé ($)', '拟定新月租（美元）'],
  'Is your building at least 23 years old?': ['¿Su edificio tiene al menos 23 años?', 'Votre immeuble a-t-il au moins 23 ans ?', '您的楼宇是否至少有 23 年楼龄？'],
  'Yes, 23 years or older': ['Sí, 23 años o más', 'Oui, 23 ans ou plus', '是，23 年或以上'],
  'No, newer or exempt': ['No, más nuevo o exento', 'Non, plus récent ou exempté', '否，较新或豁免'],
  'Fill in both rents and choose an answer to see your result.': ['Complete ambos alquileres y elija una respuesta para ver su resultado.', 'Indiquez les deux loyers et choisissez une réponse pour voir votre résultat.', '请填写两项租金并选择答案以查看结果。'],
  'Proposed change': ['Cambio propuesto', 'Changement proposé', '拟定变动'],
  'per month': ['al mes', 'par mois', '每月'],
  'Above the {cap}% cap. The most a rent-stabilized home can go up to is {amount} a month.': [
    'Supera el límite del {cap}%. El máximo para una vivienda de alquiler estabilizado es {amount} al mes.',
    'Au-dessus du plafond de {cap} %. Le maximum pour un logement à loyer encadré est de {amount} par mois.',
    '超过 {cap}% 的上限。租金稳定住房的最高月租为 {amount}。',
  ],
  'Within the {cap}% cap. The most a rent-stabilized home can go up to is {amount} a month.': [
    'Dentro del límite del {cap}%. El máximo para una vivienda de alquiler estabilizado es {amount} al mes.',
    'Dans la limite du plafond de {cap} %. Le maximum pour un logement à loyer encadré est de {amount} par mois.',
    '在 {cap}% 的上限之内。租金稳定住房的最高月租为 {amount}。',
  ],
  'The cap does not apply. This is above the {guideline}% voluntary guideline, which would be {amount} a month.': [
    'El límite no se aplica. Supera la guía voluntaria del {guideline}%, que sería {amount} al mes.',
    'Le plafond ne s’applique pas. C’est au-dessus du taux indicatif de {guideline} %, soit {amount} par mois.',
    '上限不适用。该涨幅高于 {guideline}% 的自愿指导标准（即每月 {amount}）。',
  ],
  'The cap does not apply. This is within the {guideline}% voluntary guideline, which would be {amount} a month.': [
    'El límite no se aplica. Está dentro de la guía voluntaria del {guideline}%, que sería {amount} al mes.',
    'Le plafond ne s’applique pas. C’est dans la limite du taux indicatif de {guideline} %, soit {amount} par mois.',
    '上限不适用。该涨幅在 {guideline}% 的自愿指导标准之内（即每月 {amount}）。',
  ],
  'It depends on your building.': ['Depende de su edificio.', 'Cela dépend de votre immeuble.', '这取决于您的楼宇。'],
  'If it is rent-stabilized, this is above the cap. The limit would be {amount} a month.': ['Si es de alquiler estabilizado, supera el límite, que sería {amount} al mes.', 'S’il est soumis à l’encadrement, c’est au-dessus du plafond, qui serait de {amount} par mois.', '如果受租金稳定规定约束，该涨幅超过上限，上限为每月 {amount}。'],
  'If it is rent-stabilized, this is within the cap. The limit would be {amount} a month.': ['Si es de alquiler estabilizado, está dentro del límite, que sería {amount} al mes.', 'S’il est soumis à l’encadrement, c’est dans la limite du plafond, qui serait de {amount} par mois.', '如果受租金稳定规定约束，该涨幅在上限之内，上限为每月 {amount}。'],
  'If it is newer or exempt, there is no cap. Call 311 and ask if your home is rent-stabilized.': ['Si es más nuevo o exento, no hay límite. Llame al 311 y pregunte si su vivienda es de alquiler estabilizado.', 'S’il est plus récent ou exempté, il n’y a pas de plafond. Appelez le 311 pour savoir si votre logement est soumis à l’encadrement.', '如果较新或豁免，则没有上限。请拨打 311 询问您的住房是否受租金稳定规定约束。'],
  'How to ask for a review': ['Cómo pedir una revisión', 'Comment demander un examen', '如何申请审核'],
  'Estimate only, not legal advice. Exemptions may apply, such as City of Takoma Park rules or capital improvement petitions. Call 311 to check your home.': [
    'Solo es una estimación, no asesoría legal. Puede haber excepciones, como las reglas de la ciudad de Takoma Park o peticiones por mejoras. Llame al 311 para verificar su vivienda.',
    'Estimation uniquement, pas un avis juridique. Des exceptions peuvent s’appliquer, comme les règles de la ville de Takoma Park ou les demandes liées à des travaux. Appelez le 311 pour vérifier votre logement.',
    '仅为估算，不构成法律意见。可能存在例外，例如 Takoma Park 市的规定或房屋改良申请。请拨打 311 核实您的住房。',
  ],

  // Housing: offices
  'Visit DHCA': ['Visite DHCA', 'Se rendre à DHCA', '前往 DHCA'],
  'Weekdays 8:30 AM to 5:00 PM (arrive by 4:30 PM)': ['Lunes a viernes, 8:30 AM a 5:00 PM (llegue antes de las 4:30 PM)', 'Du lundi au vendredi, de 8 h 30 à 17 h (arrivez avant 16 h 30)', '工作日上午 8:30 至下午 5:00（请在 4:30 前到达）'],
  'Open DHCA department page': ['Abrir la página de DHCA', 'Ouvrir la page de DHCA', '打开 DHCA 部门页面'],
  'Find an affordable home': ['Encuentre una vivienda asequible', 'Trouver un logement abordable', '查找可负担住房'],
  'The county has Moderately Priced Dwelling Units (MPDU), income-restricted rentals, senior housing, and programs for first-time homebuyers.': [
    'El condado ofrece viviendas a precio moderado (MPDU), alquileres con límite de ingresos, vivienda para personas mayores y programas para quienes compran su primera casa.',
    'Le comté propose des logements à prix modéré (MPDU), des locations sous condition de revenus, des logements pour personnes âgées et des programmes pour les primo-accédants.',
    '县政府提供中等价位住房 (MPDU)、有收入限制的出租房、老年住房以及首次购房者项目。',
  ],
  'MPDU rental and homeownership programs': ['Programas MPDU de alquiler y compra', 'Programmes MPDU de location et d’achat', 'MPDU 租房和购房项目'],
  'Housing Choice Vouchers (HOC) and emergency shelter': ['Vales de vivienda (HOC) y refugio de emergencia', 'Bons de logement (HOC) et hébergement d’urgence', '住房选择券 (HOC) 和紧急收容所'],
  'Utility and energy bill help through HHS': ['Ayuda de HHS con facturas de energía y servicios', 'Aide de HHS pour les factures d’énergie', 'HHS 提供的水电能源账单援助'],
  'Ask about affordable housing': ['Preguntar por vivienda asequible', 'Se renseigner sur le logement abordable', '咨询可负担住房'],

  // Medicaid check
  '3 minutes · no sign-in · nothing saved': ['3 minutos · sin iniciar sesión · no se guarda nada', '3 minutes · sans connexion · rien n’est enregistré', '3 分钟 · 无需登录 · 不保存任何信息'],
  'Have or want Medicaid? See if the new work rules apply to you': ['¿Tiene o quiere Medicaid? Vea si le aplican las nuevas reglas de trabajo', 'Vous avez ou souhaitez Medicaid ? Voyez si les nouvelles règles de travail vous concernent', '已有或想申请 Medicaid？看看新的工作规定是否适用于您'],
  'Answer three quick questions to see whether the new Medicaid work rules may apply, whether you may be exempt, and what to keep ready.': [
    'Responda tres preguntas rápidas para ver si las nuevas reglas de trabajo de Medicaid podrían aplicarse, si podría estar exento y qué tener a mano.',
    'Répondez à trois questions rapides pour savoir si les nouvelles règles de travail de Medicaid peuvent s’appliquer, si vous pouvez être exempté et quoi préparer.',
    '回答三个简短问题，了解新的 Medicaid 工作规定是否可能适用、您是否可能豁免，以及需要准备什么。',
  ],
  'Get SNAP? SNAP has its own work rules, in effect since November 1, 2025. They cover some adults up to age 64. If they apply to you and you do not meet them, you can get SNAP for only three months.': [
    '¿Recibe SNAP? SNAP tiene sus propias reglas de trabajo, vigentes desde el 1 de noviembre de 2025. Cubren a algunos adultos de hasta 64 años. Si le aplican y no las cumple, solo puede recibir SNAP durante tres meses.',
    'Vous recevez SNAP ? SNAP a ses propres règles de travail, en vigueur depuis le 1er novembre 2025. Elles concernent certains adultes jusqu’à 64 ans. Si elles s’appliquent à vous et que vous ne les respectez pas, vous ne pouvez recevoir SNAP que pendant trois mois.',
    '领取 SNAP？SNAP 有自己的工作规定，自 2025 年 11 月 1 日起生效，适用于部分 64 岁及以下的成年人。如果规定适用于您而您未达到要求，则只能领取三个月的 SNAP。',
  ],
  'Read the SNAP work rules': ['Lea las reglas de trabajo de SNAP', 'Lire les règles de travail de SNAP', '阅读 SNAP 工作规定'],
  'Rather talk to a person?': ['¿Prefiere hablar con una persona?', 'Vous préférez parler à quelqu’un ?', '想与工作人员交谈？'],
  'Stay Covered check': ['Verificación de cobertura', 'Vérification de couverture', '保险资格自查'],
  'See whether the Medicaid work rules may apply to you': ['Vea si las reglas de trabajo de Medicaid podrían aplicarle', 'Voyez si les règles de travail de Medicaid peuvent vous concerner', '查看 Medicaid 工作规定是否可能适用于您'],
  'Covers the Medicaid work rules that start January 1, 2027. Nothing you enter is saved or sent anywhere.': [
    'Trata las reglas de trabajo de Medicaid que comienzan el 1 de enero de 2027. Nada de lo que escriba se guarda ni se envía.',
    'Porte sur les règles de travail de Medicaid applicables à partir du 1er janvier 2027. Rien de ce que vous indiquez n’est enregistré ni envoyé.',
    '涵盖自 2027 年 1 月 1 日起实施的 Medicaid 工作规定。您输入的内容不会被保存或发送。',
  ],
  'Start the check': ['Comenzar la verificación', 'Commencer la vérification', '开始自查'],
  'Maryland announced on November 20, 2026 that adults will not lose or be denied Medicaid through June 30, 2027 for not meeting the new work-reporting rules. Other Medicaid changes still start January 1, 2027, including renewals every six months for some adults.': [
    'Maryland anunció el 20 de noviembre de 2026 que, hasta el 30 de junio de 2027, ningún adulto perderá Medicaid ni se le negará por no cumplir las nuevas reglas de informe de trabajo. Otros cambios de Medicaid sí comienzan el 1 de enero de 2027, incluidas renovaciones cada seis meses para algunos adultos.',
    'Le Maryland a annoncé le 20 novembre 2026 que, jusqu’au 30 juin 2027, aucun adulte ne perdra Medicaid ni ne se le verra refuser pour non-respect des nouvelles règles de déclaration de travail. D’autres changements commencent bien le 1er janvier 2027, dont le renouvellement tous les six mois pour certains adultes.',
    '马里兰州于 2026 年 11 月 20 日宣布，在 2027 年 6 月 30 日之前，成年人不会因未达到新的工作申报规定而失去 Medicaid 或被拒绝。其他 Medicaid 变更仍将于 2027 年 1 月 1 日开始，包括部分成年人每六个月续期一次。',
  ],
  'Read the state announcement': ['Lea el anuncio del estado', 'Lire l’annonce de l’État', '阅读州政府公告'],
  '1. Which age group applies to you?': ['1. ¿Cuál es su grupo de edad?', '1. Quelle est votre tranche d’âge ?', '1. 您属于哪个年龄段？'],
  'Under 19': ['Menos de 19', 'Moins de 19 ans', '19 岁以下'],
  '19 to 64': ['19 a 64', '19 à 64 ans', '19 至 64 岁'],
  '65 or older': ['65 o más', '65 ans ou plus', '65 岁或以上'],
  '2. Do any of these describe you?': ['2. ¿Alguna de estas opciones le describe?', '2. L’une de ces situations vous correspond-elle ?', '2. 以下是否有符合您的情况？'],
  'None of these apply right now': ['Ninguna se aplica ahora', 'Aucune pour le moment', '目前都不符合'],
  'Pregnant, or gave birth in the past 12 months': ['Embarazada, o dio a luz en los últimos 12 meses', 'Enceinte, ou accouchement au cours des 12 derniers mois', '怀孕，或在过去 12 个月内分娩'],
  'Caring for a child under 14 or a person with a disability': ['Cuida a un niño menor de 14 años o a una persona con discapacidad', 'S’occupe d’un enfant de moins de 14 ans ou d’une personne handicapée', '照顾 14 岁以下儿童或残障人士'],
  'Disability, health condition or substance use treatment that limits work': ['Discapacidad, problema de salud o tratamiento por consumo de sustancias que limita el trabajo', 'Handicap, problème de santé ou traitement d’une addiction limitant le travail', '因残障、健康状况或药物滥用治疗而影响工作'],
  'Have Medicare Part A or Part B': ['Tiene Medicare Parte A o Parte B', 'Bénéficie de Medicare Part A ou Part B', '有 Medicare A 部分或 B 部分'],
  'Must follow SNAP or TANF work rules': ['Debe cumplir las reglas de trabajo de SNAP o TANF', 'Soumis aux règles de travail de SNAP ou TANF', '须遵守 SNAP 或 TANF 工作规定'],
  'Veteran with a disability': ['Veterano con discapacidad', 'Ancien combattant handicapé', '残障退伍军人'],
  'Under 26 and was in foster care': ['Menor de 26 y estuvo en cuidado de crianza', 'Moins de 26 ans et ancien enfant placé', '26 岁以下且曾被寄养'],
  'American Indian or Alaska Native': ['Indígena estadounidense o nativo de Alaska', 'Amérindien ou autochtone d’Alaska', '美洲印第安人或阿拉斯加原住民'],
  'In jail or prison now or in the past 90 days': ['En la cárcel o prisión ahora o en los últimos 90 días', 'En prison actuellement ou au cours des 90 derniers jours', '目前或过去 90 天内在监狱服刑或被关押'],
  'Stayed overnight in a hospital or traveled for medical care since last renewal': ['Pasó la noche en un hospital o viajó por atención médica desde la última renovación', 'Nuit à l’hôpital ou déplacement pour des soins depuis le dernier renouvellement', '自上次续期以来曾住院过夜或因就医外出'],
  '3. Do you do any of these in a month?': ['3. ¿Hace algo de esto en un mes?', '3. Faites-vous l’une de ces choses en un mois ?', '3. 您每月是否符合以下任一项？'],
  'Earn at least $580 from a job': ['Gana al menos $580 en un trabajo', 'Gagner au moins 580 $ grâce à un emploi', '工作收入至少 580 美元'],
  'Go to school at least half-time': ['Estudia al menos medio tiempo', 'Étudier au moins à mi-temps', '至少半日制上学'],
  'Complete 80 hours of work, school, job training or volunteering combined': ['Completa 80 horas en total de trabajo, estudio, capacitación o voluntariado', 'Cumuler 80 heures de travail, d’études, de formation ou de bénévolat', '工作、上学、职业培训或志愿服务合计 80 小时'],
  'Yes, at least one': ['Sí, al menos una', 'Oui, au moins une', '是，至少一项'],
  'See my result': ['Ver mi resultado', 'Voir mon résultat', '查看结果'],
  'The Medicaid work rules do not apply at your age.': ['Las reglas de trabajo de Medicaid no se aplican a su edad.', 'Les règles de travail de Medicaid ne s’appliquent pas à votre âge.', 'Medicaid 工作规定不适用于您的年龄。'],
  'They cover some adults ages 19 to 64. Keep your contact information up to date with Maryland Health Connection and complete your renewal on time.': [
    'Cubren a algunos adultos de 19 a 64 años. Mantenga sus datos al día con Maryland Health Connection y renueve a tiempo.',
    'Elles concernent certains adultes de 19 à 64 ans. Tenez vos coordonnées à jour auprès de Maryland Health Connection et renouvelez à temps.',
    '规定适用于部分 19 至 64 岁的成年人。请在 Maryland Health Connection 更新您的联系方式，并按时续期。',
  ],
  'You may not have to meet the work rules.': ['Es posible que no tenga que cumplir las reglas de trabajo.', 'Vous n’avez peut-être pas à respecter les règles de travail.', '您可能不需要遵守工作规定。'],
  'Maryland Health Connection makes the decision and may ask you for proof. Read any letter or email from them, and reply by the date it gives.': [
    'Maryland Health Connection toma la decisión y puede pedirle pruebas. Lea sus cartas y correos, y responda antes de la fecha indicada.',
    'Maryland Health Connection prend la décision et peut vous demander des justificatifs. Lisez ses lettres et e-mails, et répondez avant la date indiquée.',
    '由 Maryland Health Connection 作出决定，并可能要求您提供证明。请阅读其信件或电子邮件，并在规定日期前回复。',
  ],
  'You may already meet the work rules.': ['Es posible que ya cumpla las reglas de trabajo.', 'Vous respectez peut-être déjà les règles de travail.', '您可能已符合工作规定。'],
  'Maryland Health Connection first checks data it already has. Keep pay stubs, school enrollment letters, and training or volunteer records in case it asks for more proof.': [
    'Maryland Health Connection revisa primero los datos que ya tiene. Guarde talones de pago, cartas de inscripción escolar y registros de capacitación o voluntariado por si le pide más pruebas.',
    'Maryland Health Connection vérifie d’abord les données dont il dispose. Conservez vos bulletins de paie, attestations de scolarité et justificatifs de formation ou de bénévolat au cas où il en demanderait plus.',
    'Maryland Health Connection 会先核查已有数据。请保留工资单、入学证明以及培训或志愿服务记录，以备其要求更多证明。',
  ],
  'The work rules may apply to you.': ['Las reglas de trabajo podrían aplicarle.', 'Les règles de travail peuvent s’appliquer à vous.', '工作规定可能适用于您。'],
  'You can meet them in a month by earning at least $580 from a job, attending school at least half-time, or completing 80 hours of any mix of paid work, school, job training and volunteering. Maryland will still ask you to verify this from January 2027, but you will not lose or be denied Medicaid through June 30, 2027 for not meeting the work rules.': [
    'Puede cumplirlas en un mes si gana al menos $580 en un trabajo, estudia al menos medio tiempo o completa 80 horas combinando trabajo pagado, estudio, capacitación y voluntariado. Maryland le pedirá verificarlo desde enero de 2027, pero hasta el 30 de junio de 2027 no perderá Medicaid ni se le negará por no cumplir las reglas.',
    'Vous pouvez les respecter en un mois en gagnant au moins 580 $ grâce à un emploi, en étudiant au moins à mi-temps ou en cumulant 80 heures de travail rémunéré, d’études, de formation et de bénévolat. Le Maryland vous demandera de le justifier dès janvier 2027, mais jusqu’au 30 juin 2027 vous ne perdrez pas Medicaid et il ne vous sera pas refusé pour non-respect de ces règles.',
    '您可以通过以下方式在一个月内达到要求：工作收入至少 580 美元、至少半日制上学，或有偿工作、上学、职业培训和志愿服务合计 80 小时。马里兰州自 2027 年 1 月起仍会要求您核实，但在 2027 年 6 月 30 日之前，您不会因未达到工作规定而失去 Medicaid 或被拒绝。',
  ],
  'Check with Maryland Health Connection': ['Consulte con Maryland Health Connection', 'Vérifier auprès de Maryland Health Connection', '向 Maryland Health Connection 查询'],
  'Contact 311 for help': ['Contactar al 311 para recibir ayuda', 'Contacter le 311 pour obtenir de l’aide', '联系 311 获取帮助'],
  'Check again': ['Verificar otra vez', 'Vérifier à nouveau', '重新自查'],

  // Benefits finder
  'Benefits finder': ['Buscador de beneficios', 'Recherche d’aides', '福利查询'],
  'Find out what your household may get': ['Vea qué podría recibir su hogar', 'Découvrez à quoi votre foyer peut avoir droit', '了解您的家庭可能获得的福利'],
  'Compares your household size and monthly income with the current official limits for food, health coverage, energy relief, and nutrition support. Nothing is saved.': [
    'Compara el tamaño de su hogar y sus ingresos mensuales con los límites oficiales actuales para alimentos, cobertura médica, energía y nutrición. No se guarda nada.',
    'Compare la taille de votre foyer et vos revenus mensuels aux plafonds officiels actuels pour l’alimentation, la couverture santé, l’énergie et la nutrition. Rien n’est enregistré.',
    '将您的家庭人数和月收入与食品、医疗保险、能源和营养援助的现行官方限额进行比较。不保存任何信息。',
  ],
  'Start finder': ['Comenzar', 'Commencer', '开始查询'],
  'Household size': ['Tamaño del hogar', 'Taille du foyer', '家庭人数'],
  person: ['persona', 'personne', '人'],
  people: ['personas', 'personnes', '人'],
  'Approx. monthly income before taxes ($)': ['Ingreso mensual aproximado antes de impuestos ($)', 'Revenu mensuel approximatif avant impôts ($)', '税前月收入约数（美元）'],
  'My household includes (check all that apply)': ['Mi hogar incluye (marque todo lo que corresponda)', 'Mon foyer comprend (cochez tout ce qui s’applique)', '我的家庭包括（可多选）'],
  'A child under 5': ['Un niño menor de 5 años', 'Un enfant de moins de 5 ans', '5 岁以下儿童'],
  'A child or teen age 5 to 18': ['Un niño o adolescente de 5 a 18 años', 'Un enfant ou adolescent de 5 à 18 ans', '5 至 18 岁儿童或青少年'],
  'Someone who is pregnant (do not count the baby in household size)': ['Una persona embarazada (no cuente al bebé en el tamaño del hogar)', 'Une personne enceinte (ne comptez pas le bébé dans la taille du foyer)', '孕妇（家庭人数请勿计入胎儿）'],
  'Show programs': ['Ver programas', 'Voir les programmes', '显示项目'],
  'Programs you may qualify for': ['Programas para los que podría calificar', 'Programmes auxquels vous pourriez avoir droit', '您可能符合资格的项目'],
  'Edit answers': ['Editar respuestas', 'Modifier les réponses', '修改答案'],
  'Your income is above the limits we checked for your household size.': ['Sus ingresos superan los límites que revisamos para el tamaño de su hogar.', 'Vos revenus dépassent les plafonds vérifiés pour la taille de votre foyer.', '您的收入超过了我们核查的相应家庭人数限额。'],
  'May qualify': ['Podría calificar', 'Éligibilité possible', '可能符合资格'],
  'a month': ['al mes', 'par mois', '每月'],
  'Limits:': ['Límites:', 'Plafonds :', '限额：'],
  'Official limits': ['Límites oficiales', 'Plafonds officiels', '官方限额'],
  'Program not listed? You can still apply. Different limits can apply if someone is 60 or older or has a disability, and people who get SNAP or Medicaid may be able to get WIC. For food near you, call 311.': [
    '¿No aparece un programa? Igual puede solicitarlo. Puede haber otros límites si alguien tiene 60 años o más o una discapacidad, y quienes reciben SNAP o Medicaid podrían recibir WIC. Para encontrar alimentos cerca, llame al 311.',
    'Un programme n’apparaît pas ? Vous pouvez quand même faire une demande. D’autres plafonds peuvent s’appliquer si une personne a 60 ans ou plus ou est handicapée, et les bénéficiaires de SNAP ou Medicaid peuvent parfois recevoir WIC. Pour trouver de la nourriture près de chez vous, appelez le 311.',
    '没有列出某个项目？您仍可申请。如果有人年满 60 岁或有残障，可能适用不同限额；领取 SNAP 或 Medicaid 的人也可能获得 WIC。如需查找附近的食品，请拨打 311。',
  ],
  'This compares income only. Other rules apply, including immigration status, and the state or your local office makes the decision.': [
    'Solo se comparan los ingresos. Hay otras reglas, incluido el estatus migratorio, y la decisión la toma el estado o su oficina local.',
    'Seuls les revenus sont comparés. D’autres règles s’appliquent, dont le statut migratoire, et la décision revient à l’État ou à votre bureau local.',
    '此处仅比较收入。还有其他规定，包括移民身份，最终由州政府或当地办公室决定。',
  ],
  '2 minutes · no sign-in · nothing saved': ['2 minutos · sin iniciar sesión · no se guarda nada', '2 minutes · sans connexion · rien n’est enregistré', '2 分钟 · 无需登录 · 不保存任何信息'],
  'Not sure what to apply for?': ['¿No sabe qué solicitar?', 'Vous ne savez pas quoi demander ?', '不确定申请什么？'],
  'See which food, health coverage, energy, and nutrition programs may fit your household.': ['Vea qué programas de alimentos, salud, energía y nutrición podrían servirle a su hogar.', 'Voyez quels programmes d’alimentation, de santé, d’énergie et de nutrition peuvent convenir à votre foyer.', '查看哪些食品、医疗保险、能源和营养项目可能适合您的家庭。'],
  'Need rent or eviction help? Open Housing Support': ['¿Necesita ayuda con el alquiler o un desalojo? Abra Ayuda de vivienda', 'Besoin d’aide pour le loyer ou une expulsion ? Ouvrir l’Aide au logement', '需要房租或驱逐方面的帮助？打开住房支持'],

  // Program names, notes and dates from benefitLimits.ts
  'Food (SNAP)': ['Alimentos (SNAP)', 'Alimentation (SNAP)', '食品 (SNAP)'],
  'The state sets your benefit amount after deductions such as housing costs. Some adults must also meet work rules.': ['El estado fija el monto tras deducciones como los costos de vivienda. Algunos adultos también deben cumplir reglas de trabajo.', 'L’État fixe le montant après déductions, comme les frais de logement. Certains adultes doivent aussi respecter des règles de travail.', '州政府会在扣除住房费用等项目后确定金额。部分成年人还须符合工作规定。'],
  'Income limit before taxes': ['Límite de ingresos antes de impuestos', 'Plafond de revenus avant impôts', '税前收入限额'],
  'Apply for SNAP on Maryland Benefits': ['Solicitar SNAP en Maryland Benefits', 'Demander SNAP sur Maryland Benefits', '在 Maryland Benefits 申请 SNAP'],
  'Adults 19 to 64': ['Adultos de 19 a 64', 'Adultes de 19 à 64 ans', '19 至 64 岁成年人'],
  'Children under 19 (MCHP)': ['Menores de 19 (MCHP)', 'Moins de 19 ans (MCHP)', '19 岁以下儿童 (MCHP)'],
  'Pregnant, counting one expected baby': ['Embarazada, contando un bebé en camino', 'Enceinte, en comptant un bébé à naître', '孕妇，计入一名胎儿'],
  'Health coverage (Medicaid / MCHP)': ['Cobertura médica (Medicaid / MCHP)', 'Couverture santé (Medicaid / MCHP)', '医疗保险 (Medicaid / MCHP)'],
  'Only the groups listed here are within the income limit. People 65 or older, blind or disabled have different income and asset limits.': ['Solo los grupos indicados están dentro del límite. Las personas de 65 o más, ciegas o con discapacidad tienen otros límites de ingresos y bienes.', 'Seuls les groupes indiqués respectent le plafond. Les personnes de 65 ans ou plus, aveugles ou handicapées ont d’autres plafonds de revenus et de biens.', '仅列出的群体在收入限额之内。65 岁或以上、失明或残障人士适用不同的收入和资产限额。'],
  'Apply on Maryland Health Connection': ['Solicitar en Maryland Health Connection', 'Faire une demande sur Maryland Health Connection', '在 Maryland Health Connection 申请'],
  'Energy & Utility Relief (MEAP)': ['Ayuda de energía y servicios (MEAP)', 'Aide à l’énergie (MEAP)', '能源与水电援助 (MEAP)'],
  'Grants that help with home heating bills. The same application covers help with electric bills.': ['Subvenciones para la calefacción del hogar. La misma solicitud cubre la ayuda con la electricidad.', 'Subventions pour les factures de chauffage. La même demande couvre l’aide pour l’électricité.', '帮助支付家庭取暖账单的补助。同一申请也涵盖电费援助。'],
  'See how to apply for energy assistance': ['Vea cómo solicitar ayuda de energía', 'Voir comment demander une aide à l’énergie', '了解如何申请能源援助'],
  'WIC Nutrition Program': ['Programa de nutrición WIC', 'Programme de nutrition WIC', 'WIC 营养项目'],
  'For pregnant people, new parents, infants and children under 5. A WIC clinic also checks nutritional need.': ['Para personas embarazadas, padres recientes, bebés y niños menores de 5. Una clínica WIC también evalúa la necesidad nutricional.', 'Pour les personnes enceintes, jeunes parents, nourrissons et enfants de moins de 5 ans. Une clinique WIC évalue aussi le besoin nutritionnel.', '面向孕妇、新手父母、婴儿和 5 岁以下儿童。WIC 诊所还会评估营养需求。'],
  'Income limit before taxes, counting one expected baby': ['Límite de ingresos antes de impuestos, contando un bebé en camino', 'Plafond de revenus avant impôts, en comptant un bébé à naître', '税前收入限额，计入一名胎儿'],
  'See how to apply for WIC': ['Vea cómo solicitar WIC', 'Voir comment demander WIC', '了解如何申请 WIC'],
  'Oct 1, 2026 to Sept 30, 2027': ['1 de octubre de 2026 al 30 de septiembre de 2027', 'du 1er octobre 2026 au 30 septembre 2027', '2026 年 10 月 1 日至 2027 年 9 月 30 日'],
  'effective Feb 1, 2026': ['vigentes desde el 1 de febrero de 2026', 'en vigueur depuis le 1er février 2026', '自 2026 年 2 月 1 日起生效'],
  'July 1, 2026 to June 30, 2027': ['1 de julio de 2026 al 30 de junio de 2027', 'du 1er juillet 2026 au 30 juin 2027', '2026 年 7 月 1 日至 2027 年 6 月 30 日'],
  'May 29, 2026 to June 30, 2027': ['29 de mayo de 2026 al 30 de junio de 2027', 'du 29 mai 2026 au 30 juin 2027', '2026 年 5 月 29 日至 2027 年 6 月 30 日'],
} satisfies TextTable;

/** Each table on its own, so a test can check that no wording is listed twice. */
export const TEXT_TABLES: Record<string, TextTable> = {
  HOUSING_AND_TOOLS_TEXT, SHARED_TOPIC_TEXT, BUSINESS_TEXT, GOVERNMENT_TEXT, GUIDE_TEXT, HHS_TEXT, HOLIDAY_TEXT, PARKS_TEXT, REPORT_TEXT,
  TRANSIT_TEXT, VOTING_TEXT,
};

const TEXT = {
  ...HOUSING_AND_TOOLS_TEXT,
  ...SHARED_TOPIC_TEXT,
  ...BUSINESS_TEXT,
  ...GOVERNMENT_TEXT,
  ...GUIDE_TEXT,
  ...HHS_TEXT,
  ...HOLIDAY_TEXT,
  ...PARKS_TEXT,
  ...REPORT_TEXT,
  ...TRANSIT_TEXT,
  ...VOTING_TEXT,
};

export type ToolText = keyof typeof TEXT;
export const TOOL_TEXT: Record<string, string[]> = TEXT;

const COLUMN: Record<Exclude<LanguageCode, 'en'>, number> = { es: 0, fr: 1, zh: 2 };

export function hasToolText(english: string): boolean {
  return Object.hasOwn(TOOL_TEXT, english);
}

/** Wording that comes from data files. Falls back to English; the tests check that none is missing. */
export function translateToolText(language: LanguageCode, english: string): string {
  return language === 'en' ? english : (TOOL_TEXT[english]?.[COLUMN[language]] ?? english);
}

export type Translate = (english: ToolText, values?: Record<string, string | number>) => string;

export function toolTranslator(language: LanguageCode): Translate {
  return (english, values = {}) =>
    translateToolText(language, english).replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
}
