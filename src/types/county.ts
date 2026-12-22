export type LanguageCode = 'en' | 'es' | 'fr' | 'zh';

export type FontScale = 'normal' | 'large' | 'xlarge';

export type ServiceCategory =
  | 'all'
  | 'payments'
  | 'property'
  | 'transit'
  | 'health'
  | 'parks'
  | 'business'
  | 'jobs';

export type EventCategory = 'all' | 'hearing' | 'community' | 'library' | 'recreation';

export interface CountyService {
  id: string;
  title: string;
  shortDesc: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  departmentId: string;
  departmentName: string;
  estimatedTime: string;
  fee: string;
  summary: string;
  steps: string[];
  requiredDocs: string[];
  phone: string;
  tty?: string;
  hours: string;
  onlineAvailable: boolean;
  actionLabel: string;
  keywords: string[];
  mc311Topic?: string;
}

export interface DepartmentDivision {
  name: string;
  description: string;
  contact?: string;
}

export interface DepartmentProgram {
  title: string;
  description: string;
  eligibility?: string;
  actionLabel?: string;
  mc311Topic?: string;
}

export interface DepartmentLocation {
  name: string;
  address: string;
  hours: string;
  accessibility?: string;
}

export interface DepartmentFAQ {
  question: string;
  answer: string;
}

export interface CountyDepartment {
  id: string;
  name: string;
  abbreviation: string;
  mission: string;
  phone: string;
  tty: string;
  /** Left out when the county doesn't list one. */
  email?: string;
  address: string;
  hours: string;
  servicesCount: number;
  category: string;
  overview?: string;
  divisions?: DepartmentDivision[];
  programs?: DepartmentProgram[];
  locations?: DepartmentLocation[];
  faqs?: DepartmentFAQ[];
  accessibilityNote?: string;
  languagesNote?: string;
  featuredServiceIds?: string[];
  mc311Topic?: string;
  responseNote?: string;
  heroImage?: string;
  heroImageKey?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  relatedIds?: string[];
}

export interface NewsItem {
  id: string;
  title: string;
  deck: string;
  body: string[];
  category: string;
  date: string;
  readTime: string;
  department: string;
  image?: string;
  imageKey?: string;
  imageUrl?: string;
  imageAlt?: string;
  featured?: boolean;
}

export interface CountyEvent {
  id: string;
  title: string;
  dateDisplay: string;
  isoStart: string;
  isoEnd: string;
  timeDisplay: string;
  location: string;
  category: Exclude<EventCategory, 'all'>;
  categoryLabel: string;
  summary: string;
  accessibility: string;
}

export interface CountyAlert {
  id: string;
  level: 'Notice' | 'Advisory';
  title: string;
  detail: string;
  effectiveDate: string;
  actionText: string;
  targetSection: string;
}

export interface MC311Request {
  id: string;
  topic: string;
  location: string;
  description: string;
  contact: string;
  submittedAt: string;
  status: string;
  needsAccommodation: boolean;
  photoName?: string;
  photoPreviewUrl?: string;
}

export interface AccessibilityPrefs {
  language: LanguageCode;
  fontScale: FontScale;
  highContrast: boolean;
  readableSpacing: boolean;
  reducedMotion: boolean;
}

export type Weekday = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';

export type CollectionLookupResult =
  | { status: 'county'; address: string; recyclingDay: Weekday | null; trashDay: Weekday | null }
  | { status: 'town'; address: string; town: string; url: string }
  | { status: 'no_service'; address: string }
  | { status: 'choose'; options: string[] }
  | { status: 'not_found' };

export interface WeatherAlert {
  id: string;
  /** Official name, such as "Winter Storm Warning". */
  event: string;
  /** Act now: any warning or emergency. Watches and advisories are not urgent. */
  urgent: boolean;
  area: string;
  /** ISO times. A null start means it is already in effect. */
  startsAt: string | null;
  endsAt: string;
  whatToDo: string[];
  details: string[];
}

export interface WeatherAlertsResponse {
  checkedAt: string;
  alerts: WeatherAlert[];
}
