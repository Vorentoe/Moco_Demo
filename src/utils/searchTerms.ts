/**
 * Words residents type in Spanish, French or Chinese, matched to the English wording used on this site.
 *
 * Write Spanish and French terms in lower case without accents; plurals ending in s, es or x match on their own.
 * Longer terms win over shorter ones, so "asistencia medica" can mean Medicaid while "medica" means nothing.
 */
export interface SearchTopic {
  id: string;
  /** English wording to look for. A page must contain at least one of these as whole words. */
  find: string[];
  /** Extra English wording that moves a page up, but never adds a page by itself. */
  boost?: string[];
  /** Words also used in English. They count only when the rest of the query is not English. */
  shared?: string[];
  words?: string[];
  /** Chinese and Korean terms. These languages have no spaces, so terms match anywhere in the query. */
  cjk?: string[];
}

export const SEARCH_TOPICS: SearchTopic[] = [
  {
    id: 'holidays',
    find: ['holiday schedule'],
    words: ['feriado', 'dia feriado', 'dia festivo', 'festivo', 'jour ferie', 'ferie'],
    cjk: ['节假日', '節假日', '假日', '공휴일'],
  },
  {
    id: 'property-tax',
    find: ['property tax'],
    boost: ['tax', 'pay'],
    shared: ['taxes'],
    words: [
      'impuesto', 'impuesto predial', 'predial', 'impuesto a la propiedad', 'impuesto sobre la propiedad',
      'impot', 'impot foncier', 'taxe', 'taxe fonciere',
    ],
    cjk: ['税', '稅', '房产税', '房產稅', '房地产税', '房地產稅', '地税', '地稅', '缴税', '繳稅', '交税', '交稅', '세금', '재산세'],
  },
  {
    id: 'parking-ticket',
    find: ['parking ticket', 'parking citation'],
    boost: ['parking'],
    words: [
      'multa', 'multa de estacionamiento', 'multa de parqueo', 'multa de parking', 'ticket de estacionamiento',
      'ticket de parqueo', 'infraccion de estacionamiento', 'boleta de estacionamiento',
      'amende', 'amende de stationnement', 'contravention', 'contravention de stationnement', 'pv de stationnement',
    ],
    cjk: ['罚单', '罰單', '停车罚单', '停車罰單', '违章停车', '違規停車', '违规停车', '停车罚款', '停車罰款'],
  },
  {
    id: 'parking',
    find: ['parking'],
    words: ['estacionamiento', 'parqueo', 'aparcamiento', 'stationnement'],
    cjk: ['停车', '停車', '주차'],
  },
  {
    id: 'voting',
    find: ['voting', 'voter', 'ballot', 'election'],
    shared: ['vote', 'voter', 'election', 'elections'],
    words: [
      'votar', 'voto', 'votacion', 'votante', 'votaciones', 'eleccion', 'elecciones', 'papeleta', 'boleta electoral',
      'boleta de votacion', 'casilla electoral', 'junta electoral', 'inscripcion de votantes',
      'scrutin', 'bulletin de vote', 'bureau de vote', 'liste electorale', 'carte electorale',
      'vote par correspondance', 'electeur', 'comment voter', 'ou voter', 'pour voter', 'voter par correspondance',
    ],
    cjk: ['投票', '选举', '選舉', '选票', '選票', '选民', '選民', '투표', '선거'],
  },
  {
    id: 'medicaid',
    find: ['medicaid'],
    boost: ['health'],
    shared: ['medicaid'],
    words: ['asistencia medica', 'assistance medicale', 'aide medicale'],
    cjk: ['医疗补助', '醫療補助', '医疗援助', '醫療援助', '白卡', '메디케이드'],
  },
  {
    id: 'snap',
    find: ['snap'],
    boost: ['food', 'benefits'],
    shared: ['snap', 'ebt'],
    words: [
      'cupones de alimentos', 'cupones de comida', 'cupon de alimentos', 'cupon de comida', 'cupones para alimentos',
      'cupones para comida', 'estampilla', 'estampillas de comida', 'estampillas de alimentos',
      'estampillas para comida', 'asistencia nutricional', 'tarjeta ebt',
      'bon alimentaire', 'bons alimentaires', 'coupon alimentaire', 'coupons alimentaires', 'timbres alimentaires',
    ],
    cjk: ['食品券', '粮食券', '糧食券', '食物券', '粮票', '糧票', '补充营养援助', '補充營養援助', '营养补助', '營養補助', '食品补助', '食品補助'],
  },
  {
    id: 'food-help',
    find: ['food assistance', 'emergency food', 'snap'],
    boost: ['food', 'benefits'],
    words: [
      'comida', 'alimento', 'ayuda alimentaria', 'asistencia alimentaria', 'despensa', 'banco de alimentos',
      'banco de comida', 'nourriture', 'aide alimentaire', 'banque alimentaire', 'colis alimentaire',
    ],
    cjk: ['食物', '食品', '食物银行', '食物銀行', '食品银行', '食品銀行', '식품'],
  },
  {
    id: 'health-insurance',
    find: ['medicaid', 'uninsured', 'health care'],
    boost: ['health', 'clinics'],
    words: [
      'seguro medico', 'seguro de salud', 'aseguranza medica', 'aseguranza de salud', 'cobertura medica',
      'assurance maladie', 'assurance sante', 'couverture maladie', 'couverture sante',
    ],
    cjk: ['医疗保险', '醫療保險', '健康保险', '健康保險', '医保', '醫保', '의료보험', '건강보험'],
  },
  {
    id: 'health',
    find: ['health'],
    boost: ['clinics', 'medicaid'],
    words: ['salud', 'clinica', 'sante', 'clinique'],
    cjk: ['医疗', '醫療', '健康', '诊所', '診所', '건강', '의료'],
  },
  {
    id: 'benefits',
    find: ['public benefits', 'benefits screener', 'snap'],
    boost: ['benefits', 'bills'],
    words: ['beneficio', 'beneficios publicos', 'ayuda publica', 'aide sociale', 'aides sociales', 'prestations sociales'],
    cjk: ['福利', '社会福利', '社會福利'],
  },
  {
    // Rules about working to keep Medicaid or SNAP, not a job search.
    id: 'work-rules',
    find: ['medicaid', 'snap'],
    words: [
      'reglas de trabajo', 'regla de trabajo', 'requisito de trabajo', 'requisitos de trabajo', 'requisitos laborales',
      'exigences de travail', 'obligation de travail', 'conditions de travail',
    ],
    cjk: ['工作要求', '工作规定', '工作規定'],
  },
  {
    id: 'energy-bills',
    find: ['utility bill', 'energy assistance'],
    boost: ['bills', 'energy'],
    words: [
      'luz', 'electricidad', 'calefaccion', 'factura de luz', 'recibo de luz', 'recibo de la luz', 'cuenta de luz',
      'factura de gas', 'recibo de gas', 'factura', 'ayuda de energia', 'asistencia de energia', 'energia',
      'electricite', 'chauffage', 'facture', 'facture d electricite', 'facture de gaz', 'aide energie',
      'aide a l energie', 'energie',
    ],
    cjk: ['电费', '電費', '水电费', '水電費', '煤气费', '煤氣費', '燃气费', '燃氣費', '暖气', '暖氣', '取暖', '供暖', '能源', '账单', '帳單', '賬單'],
  },
  {
    id: 'library',
    find: ['library', 'libraries'],
    words: ['biblioteca', 'libro', 'bibliotheque', 'mediatheque', 'livre'],
    cjk: ['图书馆', '圖書館', '图书', '圖書', '借书', '借書', '도서관'],
  },
  {
    id: 'jobs',
    find: ['job', 'careers', 'recruitment'],
    words: ['empleo', 'trabajo', 'vacante', 'bolsa de trabajo', 'emploi', 'travail', 'recrutement', 'offre d emploi'],
    cjk: ['工作', '招聘', '求职', '求職', '职位', '職位', '就业', '就業', '找工', '일자리', '채용'],
  },
  {
    id: 'eviction',
    find: ['eviction', 'eviction prevention', 'tenant'],
    boost: ['tenant rights'],
    words: [
      'desalojo', 'desalojar', 'desalojan', 'desalojado', 'desahucio', 'orden de desalojo', 'aviso de desalojo',
      'expulsion', 'expulser', 'avis d expulsion', 'expulsion locative',
    ],
    cjk: ['驱逐', '驅逐', '驱赶', '驅趕', '赶出', '趕出', '逼迁', '逼遷', '迫迁', '迫遷', '퇴거'],
  },
  {
    id: 'rent',
    find: ['rent stabilization', 'rent cap', 'renter', 'tenant'],
    boost: ['affordable housing'],
    shared: ['rent'],
    words: [
      'renta', 'alquiler', 'arriendo', 'aumento de renta', 'aumento de alquiler', 'casero', 'inquilino', 'arrendador',
      'arrendatario', 'loyer', 'augmentation de loyer', 'locataire', 'bailleur',
    ],
    cjk: ['房租', '租金', '租房', '涨租', '漲租', '加租', '房东', '房東', '租客', '임대', '집세'],
  },
  {
    id: 'potholes',
    find: ['pothole'],
    boost: ['report', 'road'],
    words: ['bache', 'hoyo', 'hueco', 'nid de poule', 'nids de poule'],
    cjk: ['坑洞', '路坑', '坑洼', '坑窪', '路面破损', '路面破損'],
  },
  {
    id: 'trash',
    find: ['trash'],
    boost: ['recycling', 'pickup', 'collection'],
    words: [
      'basura', 'recogida de basura', 'recoleccion', 'recoleccion de basura', 'desechos de comida', 'restos de comida',
      'ordure', 'ordures menageres', 'dechet', 'dechets alimentaires', 'poubelle', 'collecte des dechets',
    ],
    cjk: ['垃圾', '收运', '收運', '厨余', '廚餘', '쓰레기'],
  },
  {
    id: 'bulk-pickup',
    find: ['bulk pickup', 'scrap metal'],
    boost: ['trash'],
    words: ['objetos grandes', 'basura grande', 'muebles viejos', 'encombrant'],
    cjk: ['大件垃圾', '大型垃圾', '大件清运', '大件清運'],
  },
  {
    id: 'recycling',
    find: ['recycling'],
    boost: ['trash', 'pickup', 'collection'],
    words: ['reciclaje', 'reciclar', 'recyclage', 'recycler'],
    cjk: ['回收', '재활용'],
  },
  {
    id: 'bus',
    find: ['ride on bus', 'ride on', 'transit'],
    boost: ['bus', 'routes'],
    shared: ['bus', 'buses', 'ride on'],
    words: [
      'autobus', 'autobuses', 'transporte', 'transporte publico', 'parada de autobus', 'horario de autobus',
      'transport en commun', 'transports en commun', 'transport public', 'transports publics',
    ],
    cjk: ['公交', '公交车', '公车', '公車', '巴士', '公共汽车', '公共汽車', '公共交通', '버스', '교통'],
  },
  {
    id: 'building-permits',
    find: ['building permit', 'permitting'],
    boost: ['permit', 'inspections'],
    words: [
      'permiso', 'permiso de construccion', 'permiso de obra', 'permis', 'permis de construire', 'inspeccion',
    ],
    cjk: ['许可', '許可', '许可证', '許可證', '建筑许可', '建築許可', '施工许可', '施工許可', '허가'],
  },
  {
    id: 'business-license',
    find: ['business licensing', 'business license', 'business center'],
    boost: ['small business'],
    words: [
      'licencia de negocio', 'licencia comercial', 'permiso de negocio', 'permiso de comida', 'permiso de alimentos',
      'licence commerciale', 'permis d exploitation',
    ],
    cjk: ['营业执照', '營業執照', '商业许可', '商業許可', '商业执照', '商業執照', '食品许可', '食品許可', '食品安全'],
  },
  {
    // Work permits and deportation are immigration questions, not building permits or evictions.
    id: 'immigration',
    find: ['immigrant'],
    words: [
      'inmigrante', 'inmigracion', 'permiso de trabajo', 'deportacion', 'ciudadania',
      'immigre', 'permis de travail', 'permis de sejour', 'expulsion du territoire', 'citoyennete',
    ],
    cjk: ['移民', '工作许可', '工作許可', '工卡', '驱逐出境', '驅逐出境', '递解出境', '遞解出境', '入籍'],
  },
  {
    // Not county services, and easy to confuse with one. No result is better than a wrong one.
    id: 'not-county',
    find: [],
    words: [
      'impuesto sobre la renta', 'impuesto a la renta', 'impuesto sobre los ingresos', 'impuesto sobre ingresos',
      'declaracion de impuestos', 'licencia de conducir', 'licencia de manejar', 'permiso de conducir',
      'multa de transito', 'multa de trafico', 'multa de velocidad', 'multa por exceso de velocidad', 'seguro social',
      'horario de trabajo', 'impot sur le revenu', 'impots sur le revenu', 'declaration d impots', 'declaration de revenus',
      'permis de conduire', 'exces de vitesse', 'amende pour exces de vitesse', 'securite sociale',
    ],
    cjk: [
      '所得税', '所得稅', '报税', '報稅', '驾照', '駕照', '驾驶执照', '駕駛執照', '超速罚单', '超速罰單', '交通罚单', '交通罰單',
      '联邦医疗保险', '聯邦醫療保險', '红蓝卡', '紅藍卡', '社会保障', '社會保障', '工作时间', '工作時間', '工作人员', '工作人員',
    ],
  },
];

/** Filler that is never useful in an English search here. */
const FOREIGN_FILLER = new Set(
  'de la el los las del al mi mis tu su sus una unos unas y es que como donde cuando cual cuanto quiero necesito puedo le les des du et une au aux ma mes ou est je il elle mon'.split(' '),
);
/** Filler that is also an English word, dropped only once the query is known not to be English. */
const SHARED_FILLER = new Set(
  'a en un con para por pour par comment dans sur son me no the and for with help este esta estos ayuda ayudar pagar buscar aide aider payer trouver faire quand quel quelle combien'.split(' '),
);

/** Lower case, no accents, and Latin punctuation turned into spaces. Chinese and Korean are kept. */
export function foldForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Removes words like "de" and "la", which otherwise match inside unrelated English words. */
export function dropForeignFiller(tokens: string[]): string[] {
  return tokens.filter((token) => !FOREIGN_FILLER.has(token));
}

interface TermMatcher {
  topic: SearchTopic;
  term: string;
  pattern: RegExp;
}

/** French "taxe" plus s is the English word "taxes". */
const NO_PLURAL = new Set(['taxe']);

const wordPattern = (term: string) => new RegExp(`(?<= )${term}${NO_PLURAL.has(term) ? '' : '(?:s|es|x)?'}(?= )`, 'g');
const longestFirst = (a: TermMatcher, b: TermMatcher) => b.term.length - a.term.length;

const FOREIGN_TERMS: TermMatcher[] = SEARCH_TOPICS.flatMap((topic) => [
  ...(topic.words ?? []).map((term) => ({ topic, term, pattern: wordPattern(term) })),
  ...(topic.cjk ?? []).map((term) => ({ topic, term, pattern: new RegExp(term, 'g') })),
]).sort(longestFirst);

const SHARED_TERMS: TermMatcher[] = SEARCH_TOPICS.flatMap((topic) =>
  (topic.shared ?? []).map((term) => ({ topic, term, pattern: wordPattern(term) })),
).sort(longestFirst);

export interface TranslatedSearch {
  topics: SearchTopic[];
  /** Other words in the query, such as a place name. */
  extraWords: string[];
}

/** The topics a Spanish, French, Chinese or Korean query is about, or null when it should be searched as English. */
export function translateSearch(query: string): TranslatedSearch | null {
  const folded = foldForSearch(query);
  // Two spaces keep neighboring words separate once a matched term is cut out.
  let rest = ` ${folded.replace(/ /g, '  ')} `;
  const found = new Set<SearchTopic>();

  const take = (terms: TermMatcher[]) => {
    for (const { topic, term, pattern } of terms) {
      const spaced = term.includes(' ') ? wordPattern(term.replace(/ /g, '  ')) : pattern;
      const next = rest.replace(spaced, ' ');
      if (next !== rest) {
        rest = next;
        found.add(topic);
      }
    }
  };

  take(FOREIGN_TERMS);
  const looksForeign =
    found.size > 0 ||
    // Spanish and French speakers type "bus" too, and it otherwise matches "business".
    folded === 'bus' ||
    /[\u00c0-\u024f]/.test(query) ||
    folded.split(' ').some((word) => FOREIGN_FILLER.has(word));
  if (looksForeign) take(SHARED_TERMS);
  if (found.size === 0) return null;

  // SNAP and Medicaid have separate work rules, so a named program must not bring in the other.
  const has = (id: string) => [...found].some((topic) => topic.id === id);
  if (has('snap') || has('medicaid')) {
    for (const topic of found) if (topic.id === 'work-rules') found.delete(topic);
  }

  return {
    topics: [...found],
    extraWords: rest
      .split(/\s+/)
      .filter((word) => /^[a-z0-9]{4,}$/.test(word) && !FOREIGN_FILLER.has(word) && !SHARED_FILLER.has(word)),
  };
}
