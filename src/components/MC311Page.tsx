import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Globe,
  MapPin,
  Phone,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CountyService, MC311Request } from '../types/county';
import type { CMSPageHeroOverride } from '../types/cms';
import { OfficialSourceLink } from './OfficialSourceLink';
import { findSiteAnswers, type SiteAnswer } from '../utils/answerFinder';
import { WixHeroEditButton } from './WixHeroEditButton';

interface MC311PageProps {
  initialTopic?: string;
  initialDraft?: { topic?: string; location?: string; description?: string };
  requests: MC311Request[];
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onSubmitRequest: (req: MC311Request) => void;
  onDeleteRequest?: (id: string) => void;
  onGoHome: () => void;
  onOpenDepartment: (id: string) => void;
  onSelectService?: (service: CountyService) => void;
  onNavigate?: (hash: string) => void;
}

interface ExtraFieldDef {
  label: string;
  placeholder: string;
  options?: string[];
}

interface RequestCategoryRule {
  topic: string;
  group: string;
  team: string;
  departmentId: string;
  typicalTime: string;
  keywords: string[];
  tips: string;
  extraField?: ExtraFieldDef;
}

const REQUEST_CATEGORIES: RequestCategoryRule[] = [
  // Trash, Recycling & Environment
  {
    topic: 'Missed Trash or Recycling Pickup',
    group: 'Trash, Recycling & Environment',
    team: 'Solid Waste · DEP',
    departmentId: 'dep',
    typicalTime: '2 days',
    keywords: ['trash', 'garbage', 'recycl', 'bin', 'cart', 'curb', 'pickup', 'yard trim', 'compost', 'missed'],
    tips: 'Let us know which container was missed and your usual collection day.',
    extraField: {
      label: 'Which pickup was missed?',
      placeholder: 'Select collection type',
      options: ['Blue recycling cart/bin', 'Trash collection', 'Yard trim', 'Food scraps / compost', 'Multiple items'],
    },
  },
  {
    topic: 'Bulk Trash or Scrap Metal Pickup',
    group: 'Trash, Recycling & Environment',
    team: 'Solid Waste · DEP',
    departmentId: 'dep',
    typicalTime: '2 days',
    keywords: ['bulk', 'mattress', 'couch', 'sofa', 'metal', 'appliance', 'fridge', 'furniture', 'washer', 'dryer'],
    tips: 'Scrap metal pickup is free by appointment through MC311.',
    extraField: {
      label: 'Type of item',
      placeholder: 'e.g. Metal bed frame, washing machine, couch',
    },
  },
  {
    topic: 'Illegal Dumping, Litter or Graffiti',
    group: 'Trash, Recycling & Environment',
    team: 'Environmental & Facilities · DEP / DGS',
    departmentId: 'dep',
    typicalTime: '3 days',
    keywords: ['dumping', 'litter', 'graffiti', 'debris', 'trash pile', 'alley'],
    tips: 'Share whether the debris is on public right-of-way, park land, or private property.',
  },
  {
    topic: 'Noise Complaint',
    group: 'Trash, Recycling & Environment',
    team: 'Environmental Compliance · DEP',
    departmentId: 'dep',
    typicalTime: '3 days',
    keywords: ['noise', 'loud', 'construction noise', 'leaf blower', 'music', 'barking', 'generator'],
    tips: 'Include the time of day and whether the noise is ongoing or recurring.',
  },
  {
    topic: 'Storm Drain, Flooding or Water Quality',
    group: 'Trash, Recycling & Environment',
    team: 'Watershed & Highways · DEP / MCDOT',
    departmentId: 'dep',
    typicalTime: '3 days',
    keywords: ['flood', 'storm drain', 'sewer', 'creek', 'stream', 'runoff', 'standing water', 'drain', 'water'],
    tips: 'If water is actively flooding a roadway, call 911 or 311 right away.',
  },

  // Roads, Transit & Parking
  {
    topic: 'Pothole or Sidewalk Repair',
    group: 'Roads, Transit & Parking',
    team: 'Highway Services · MCDOT',
    departmentId: 'dot',
    typicalTime: '1 day',
    keywords: ['pothole', 'road', 'street', 'pavement', 'sidewalk', 'curb', 'asphalt', 'hole', 'ramp', 'trip hazard'],
    tips: 'Nearest cross street or house number helps crews locate the spot quickly.',
    extraField: {
      label: 'Surface type',
      placeholder: 'Select surface type',
      options: ['Roadway pothole', 'Cracked or uneven sidewalk', 'Curb ramp / ADA access', 'Guardrail or bridge'],
    },
  },
  {
    topic: 'Snow, Ice or Leaf Collection',
    group: 'Roads, Transit & Parking',
    team: 'Highway Services · MCDOT',
    departmentId: 'dot',
    typicalTime: '1–2 days',
    keywords: ['snow', 'ice', 'plow', 'salt', 'leaf', 'leaves', 'unshoveled'],
    tips: 'Specify whether it is an unplowed street, icy hill, or missed leaf vacuuming.',
  },
  {
    topic: 'Street Tree or Fallen Branch',
    group: 'Roads, Transit & Parking',
    team: 'Tree Maintenance · MCDOT',
    departmentId: 'dot',
    typicalTime: '4 days',
    keywords: ['tree', 'branch', 'limb', 'stump', 'roots', 'blocking', 'fallen', 'dead tree'],
    tips: 'If a tree is actively blocking traffic or downed on wires, call 911 immediately.',
  },
  {
    topic: 'Traffic Signal, Sign or Streetlight',
    group: 'Roads, Transit & Parking',
    team: 'Traffic · MCDOT',
    departmentId: 'dot',
    typicalTime: '3 days',
    keywords: ['light', 'streetlight', 'signal', 'traffic', 'sign', 'crosswalk', 'intersection', 'lamp', 'pole', 'stop sign'],
    tips: 'Pole numbers on streetlights make repairs faster when available.',
    extraField: {
      label: 'Pole number (if visible)',
      placeholder: 'e.g. Pole #1428 or N/A',
    },
  },
  {
    topic: 'Ride On Bus Stop or Accessibility',
    group: 'Roads, Transit & Parking',
    team: 'Transit · MCDOT',
    departmentId: 'dot',
    typicalTime: 'Same day',
    keywords: ['bus', 'ride on', 'flash', 'stop', 'shelter', 'route', 'smartrip', 'transit', 'driver', 'wheelchair lift'],
    tips: 'Route numbers and stop IDs help Transit investigate quickly.',
    extraField: {
      label: 'Bus route or Stop ID',
      placeholder: 'e.g. Route 55 / Stop #26014',
    },
  },
  {
    topic: 'Parking Meter or Citation Inquiry',
    group: 'Roads, Transit & Parking',
    team: 'Parking Management · MCDOT',
    departmentId: 'dot',
    typicalTime: '2 days',
    keywords: ['parking', 'meter', 'ticket', 'citation', 'garage', 'ev charger', 'handicap parking', 'towed'],
    tips: 'Include the garage name, meter number, or citation number (no card info).',
    extraField: {
      label: 'Citation, meter, or garage #',
      placeholder: 'e.g. Garage 61 or Citation #',
    },
  },

  // Housing, Permits & Taxes
  {
    topic: 'Tenant Rights or Code Inspection',
    group: 'Housing, Permits & Property',
    team: 'Code Enforcement · DHCA',
    departmentId: 'dhca',
    typicalTime: '8 days',
    keywords: ['heat', 'mold', 'pest', 'roach', 'mice', 'landlord', 'tenant', 'rent', 'code', 'apartment', 'leak', 'tall grass', 'property', 'mpdu'],
    tips: 'No-heat and urgent life-safety housing issues receive expedited scheduling.',
    extraField: {
      label: 'Unit / Apartment # (if applicable)',
      placeholder: 'e.g. Apt 304',
    },
  },
  {
    topic: 'Building Permit or Inspection Inquiry',
    group: 'Housing, Permits & Property',
    team: 'Permitting Services · DPS',
    departmentId: 'dps',
    typicalTime: '2 days',
    keywords: ['permit', 'building', 'deck', 'solar', 'zoning', 'inspection', 'fence', 'renovation', 'construction', 'dps'],
    tips: 'Include your permit number if checking on an active application or inspection.',
    extraField: {
      label: 'Permit # (optional)',
      placeholder: 'e.g. 1048291',
    },
  },
  {
    topic: 'Property Tax Billing & Credits',
    group: 'Housing, Permits & Property',
    team: 'Treasury · Finance',
    departmentId: 'finance',
    typicalTime: '2 days',
    keywords: ['tax', 'bill', 'homestead', 'credit', 'property tax', 'escrow', 'assessment', 'refund'],
    tips: 'Do not enter bank routing or credit card numbers on this form.',
    extraField: {
      label: 'Tax account # (optional)',
      placeholder: '8-digit account number',
    },
  },

  // Health, Safety & Animals
  {
    topic: 'Health & Energy Assistance Referral',
    group: 'Health, Safety & Animals',
    team: 'DHHS Client Services',
    departmentId: 'dhhs',
    typicalTime: '2 days',
    keywords: ['food', 'snap', 'energy', 'utility', 'clinic', 'medicaid', 'health', 'senior', 'heating bill', 'assistance', 'wic', 'vaccine'],
    tips: 'For an immediate mental health crisis, call 240-777-4000 or 988 anytime.',
  },
  {
    topic: 'Animal Control, Stray or Pet License',
    group: 'Health, Safety & Animals',
    team: 'Animal Services · MCASAC',
    departmentId: 'mcasac',
    typicalTime: '1 day',
    keywords: ['animal', 'dog', 'cat', 'stray', 'pet', 'license', 'wildlife', 'raccoon', 'deer', 'rabies', 'bite', 'shelter', 'lost pet'],
    tips: 'For injured or aggressive animals right now, call 301-279-8000 for 24/7 dispatch.',
    extraField: {
      label: 'Type of animal request',
      placeholder: 'Select request type',
      options: ['Lost or found pet', 'Stray or injured animal', 'Pet licensing', 'Rabies clinic / adoption', 'Welfare concern'],
    },
  },
  {
    topic: 'Police Non-Emergency Inquiry',
    group: 'Health, Safety & Animals',
    team: 'Community Engagement · MCPD',
    departmentId: 'police',
    typicalTime: '1–2 days',
    keywords: ['police', 'safety', 'patrol', 'speeding', 'non-emergency', 'crossing guard', 'report'],
    tips: 'For emergencies or crimes in progress, call 911 immediately.',
  },
  {
    topic: 'Fire Safety & Smoke Alarm Check',
    group: 'Health, Safety & Animals',
    team: 'Risk Reduction · MCFRS',
    departmentId: 'fire',
    typicalTime: '3 days',
    keywords: ['fire', 'smoke alarm', 'detector', 'carbon monoxide', 'car seat', 'hydrant', 'mcfrs'],
    tips: 'Strobe and bed-shaker alarms are available for deaf/hard-of-hearing households.',
  },

  // Consumer, Business & Community
  {
    topic: 'Consumer Scam or Merchant Dispute',
    group: 'Consumer, Business & Community',
    team: 'Consumer Protection · OCP',
    departmentId: 'ocp',
    typicalTime: '3 days',
    keywords: ['scam', 'fraud', 'contractor', 'auto repair', 'business', 'charge', 'refund', 'consumer', 'overcharge', 'tow'],
    tips: 'Include the business name and date of transaction to speed up mediation.',
    extraField: {
      label: 'Business or merchant name',
      placeholder: 'e.g. Business name',
    },
  },
  {
    topic: 'Business or Alcohol Licensing',
    group: 'Consumer, Business & Community',
    team: 'ABS / DPS Licensing',
    departmentId: 'abs',
    typicalTime: '2 days',
    keywords: ['liquor', 'alcohol', 'abs', 'store', 'restaurant', 'license', 'vendor', 'small business', 'grant'],
    tips: 'Share whether you are a new applicant, current licensee, or retail customer.',
  },
  {
    topic: 'Library Branch or Card Help',
    group: 'Consumer, Business & Community',
    team: 'Public Libraries · MCPL',
    departmentId: 'mcpl',
    typicalTime: '1 day',
    keywords: ['library', 'book', 'mcpl', 'card', 'wifi', 'hotspot', 'study room', 'ebook', 'tech help'],
    tips: 'Mention your preferred branch if asking about holds, rooms, or assistive tech.',
  },
  {
    topic: 'Recreation, Pool or Facility Rental',
    group: 'Consumer, Business & Community',
    team: 'Recreation & CUPF',
    departmentId: 'rec',
    typicalTime: '2 days',
    keywords: ['recreation', 'pool', 'swim', 'camp', 'senior center', 'gym', 'recassist', 'park', 'field', 'auditorium', 'room rental', 'cupf'],
    tips: 'Let us know the facility name or program session.',
  },
  {
    topic: 'Voter Registration & Polling Access',
    group: 'Consumer, Business & Community',
    team: 'Board of Elections · BOE',
    departmentId: 'elections',
    typicalTime: '1–2 days',
    keywords: ['vote', 'voter', 'ballot', 'election', 'polling', 'drop box', 'mail-in'],
    tips: 'Include your ZIP code so staff can confirm nearby early voting or drop boxes.',
  },
  {
    topic: 'Employment & Application Help',
    group: 'Consumer, Business & Community',
    team: 'Human Resources · OHR',
    departmentId: 'ohr',
    typicalTime: '2 days',
    keywords: ['job', 'career', 'apply', 'hiring', 'resume', 'interview', 'internship', 'employment'],
    tips: 'You can request interview accommodations directly at any stage.',
  },

  // Accessibility & General
  {
    topic: 'ADA / ASL / Translation Accommodation',
    group: 'Accessibility & Other',
    team: 'ADA Title II Compliance · DGS',
    departmentId: 'dgs',
    typicalTime: '2 days',
    keywords: ['ada', 'asl', 'braille', 'caption', 'cart', 'interpreter', 'wheelchair', 'accessibility', 'translation', 'language', 'large print', 'tty'],
    tips: 'Include the event date or webpage/building where you need access support.',
    extraField: {
      label: 'Accommodation format needed',
      placeholder: 'Select format',
      options: ['ASL interpreter', 'CART live captioning', 'Large print / Braille / Audio', 'Language translation', 'Building / web barrier fix'],
    },
  },
  {
    topic: 'General / Other County Question',
    group: 'Accessibility & Other',
    team: 'MC311 Customer Service',
    departmentId: 'tebs',
    typicalTime: '1–2 days',
    keywords: [],
    tips: 'No problem if it does not fit a category—our 311 team routes any county request to the right office.',
  },
];

const GROUP_NAMES = Array.from(new Set(REQUEST_CATEGORIES.map((r) => r.group)));

const TURNAROUND_ROWS = [
  {
    service: 'Trash, recycling and bulk pickup',
    team: 'Solid Waste',
    requests: 100415,
    days: 2,
    label: '2 days',
    topic: 'Missed Trash or Recycling Pickup',
  },
  {
    service: 'Bus service and stops',
    team: 'Transit',
    requests: 13434,
    days: 0,
    label: 'Same day',
    topic: 'Ride On Bus Stop or Accessibility',
  },
  {
    service: 'Street trees',
    team: 'Tree Maintenance',
    requests: 9983,
    days: 4,
    label: '4 days',
    topic: 'Street Tree or Fallen Branch',
  },
  {
    service: 'Roads and potholes',
    team: 'Highway Services',
    requests: 9898,
    days: 1,
    label: '1 day',
    topic: 'Pothole or Sidewalk Repair',
  },
  {
    service: 'Traffic signals and signs',
    team: 'Traffic',
    requests: 3954,
    days: 3,
    label: '3 days',
    topic: 'Traffic Signal, Sign or Streetlight',
  },
  {
    service: 'Property and code complaints',
    team: 'Code Enforcement',
    requests: 6401,
    days: 8,
    label: '8 days',
    topic: 'Tenant Rights or Code Inspection',
  },
];

const MC311_FAQS = [
  {
    question: 'Can I submit requests that do not fit one of the popular categories?',
    answer:
      'Yes. Choose "General / Other County Question" in the full form—or simply describe it in your own words. Every Montgomery County department can be routed through MC311.',
  },
  {
    question: 'What happens if I dial 311 from a mobile phone or outside the county?',
    answer:
      'If your carrier does not route 311 directly to Montgomery County, dial 240-777-0311 to reach the exact same customer service center.',
  },
  {
    question: 'How do I get help in a language other than English?',
    answer:
      'Call 311 (or 240-777-0311) and press 2 for Spanish, or stay on the line to request an interpreter in more than 150 supported languages at no cost.',
  },
  {
    question: 'Are service requests submitted on this prototype sent to the county?',
    answer:
      'No—this redesigned prototype saves requests locally in your browser so you can test the full form, matching, and tracking. For official county tickets, dial 311 or 240-777-0311.',
  },
];

function detectBestMatch(text: string): RequestCategoryRule {
  const lower = text.toLowerCase();
  let best: RequestCategoryRule | null = null;
  let bestScore = 0;

  for (const rule of REQUEST_CATEGORIES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) score += kw.length > 5 ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = rule;
    }
  }

  return best || REQUEST_CATEGORIES[REQUEST_CATEGORIES.length - 1];
}

const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_PHOTO_BYTES = 10 * 1024 * 1024;

function compressPhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode this image. Please try a JPG or PNG photo.'));
      img.onload = () => {
        const maxWidth = 640;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Your browser could not process this photo.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function MC311Page({
  initialTopic,
  initialDraft,
  requests,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onSubmitRequest,
  onDeleteRequest,
  onGoHome,
  onOpenDepartment,
  onSelectService,
  onNavigate,
}: MC311PageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const trackSectionRef = useRef<HTMLElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [formMode, setFormMode] = useState<'describe' | 'full'>(
    initialTopic || initialDraft?.topic || initialDraft?.description ? 'full' : 'describe',
  );
  const [description, setDescription] = useState(initialDraft?.description || '');
  const [location, setLocation] = useState(initialDraft?.location || '');
  const [selectedTopic, setSelectedTopic] = useState<string>(
    initialDraft?.topic || initialTopic || '',
  );
  const [extraValue, setExtraValue] = useState('');
  const [contact, setContact] = useState('');
  const [needsAccommodation, setNeedsAccommodation] = useState(false);
  const [photoName, setPhotoName] = useState<string | undefined>(undefined);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState('');
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [lookupQuery, setLookupQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    if (initialDraft && (initialDraft.topic || initialDraft.location || initialDraft.description)) {
      if (initialDraft.topic) setSelectedTopic(initialDraft.topic);
      if (initialDraft.location) setLocation(initialDraft.location);
      if (initialDraft.description) setDescription(initialDraft.description);
      setFormMode('full');
      setSubmittedRef(null);
      setExtraValue('');
      return;
    }
    if (initialTopic) {
      setSelectedTopic(initialTopic);
      setFormMode('full');
      setSubmittedRef(null);
      setExtraValue('');
    }
  }, [initialTopic, initialDraft]);

  const activeRule = useMemo<RequestCategoryRule>(() => {
    if (selectedTopic) {
      const explicit = REQUEST_CATEGORIES.find((r) => r.topic === selectedTopic);
      if (explicit) return explicit;
      return {
        topic: selectedTopic,
        group: 'Accessibility & Other',
        team: 'MC311 Customer Service',
        departmentId: 'dgs',
        typicalTime: '1–2 days',
        keywords: [],
        tips: 'We will route your request to the appropriate Montgomery County team.',
      };
    }
    return detectBestMatch(description);
  }, [selectedTopic, description]);

  const hasTypedDescription = description.trim().length >= 3;

  const suggestedAnswers = useMemo<SiteAnswer[]>(() => {
    const q = description.trim();
    if (q.length < 4) return [];
    return findSiteAnswers(q, 3).filter((item) => item.score >= 6);
  }, [description]);

  const handleOpenSuggestedAnswer = (ans: SiteAnswer) => {
    if (ans.target.kind === 'service' && onSelectService) {
      onSelectService(ans.target.service);
    } else if (ans.target.kind === 'department') {
      onOpenDepartment(ans.target.id);
    } else if (ans.target.kind === 'route' && onNavigate) {
      onNavigate(ans.target.hash);
    } else if (ans.target.kind === 'route') {
      window.location.hash = ans.target.hash;
    }
  };

  const filteredRequests = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) return requests;
    return requests.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.topic.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q),
    );
  }, [requests, lookupQuery]);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    if (!ALLOWED_PHOTO_TYPES.has(file.type)) {
      setPhotoError('Please upload a JPG, PNG, or WebP photograph.');
      if (photoInputRef.current) photoInputRef.current.value = '';
      return;
    }
    if (file.size > MAX_RAW_PHOTO_BYTES) {
      setPhotoError('Please choose a photo smaller than 10 MB.');
      if (photoInputRef.current) photoInputRef.current.value = '';
      return;
    }
    setPhotoProcessing(true);
    try {
      const compressed = await compressPhotoFile(file);
      setPhotoName(file.name.slice(0, 120));
      setPhotoPreviewUrl(compressed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Unable to attach this photo.');
    } finally {
      setPhotoProcessing(false);
    }
  };

  const clearAttachedPhoto = () => {
    setPhotoName(undefined);
    setPhotoPreviewUrl(undefined);
    setPhotoError('');
    if (photoInputRef.current) photoInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setFormError('Please describe what you need help with.');
      return;
    }
    if (!location.trim()) {
      setFormError('Please enter a street address, cross street, or ZIP code.');
      return;
    }
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const refId = `MCF-${randomDigits}`;
    const fullDescription =
      extraValue.trim() && activeRule.extraField
        ? `${description.trim()} (${activeRule.extraField.label}: ${extraValue.trim()})`
        : description.trim();

    onSubmitRequest({
      id: refId,
      topic: activeRule.topic,
      location: location.trim(),
      description: fullDescription,
      contact: contact.trim() || 'No email/phone provided',
      submittedAt: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
      status: 'Received (Local Demo)',
      needsAccommodation,
      ...(photoPreviewUrl ? { photoName, photoPreviewUrl } : {}),
    });
    setSubmittedRef(refId);
    setDescription('');
    setLocation('');
    setExtraValue('');
    setContact('');
    setNeedsAccommodation(false);
    clearAttachedPhoto();
    setFormError('');
  };

  const startWithServiceTopic = (topicName: string) => {
    setSelectedTopic(topicName);
    setExtraValue('');
    setFormMode('full');
    setSubmittedRef(null);
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const descEl = document.getElementById('mc311-desc');
    if (descEl) {
      window.setTimeout(() => descEl.focus(), 250);
    }
  };

  return (
    <div className="surface-canvas">
      {/* Task-First Civic Hero Band */}
      <section
        id="report"
        className={`border-b border-hairline ${
          visualEditMode ? 'ring-2 ring-inset ring-white/80' : ''
        }`}
        style={{
          backgroundColor: 'var(--accent-primary)',
          color: 'var(--accent-primary-fg)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-8 lg:pb-14">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} inverted label="Edit MC311 header" />
          )}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm opacity-90"
          >
            <button
              type="button"
              onClick={onGoHome}
              className="hover:underline underline-offset-4 cursor-pointer min-h-[36px] inline-flex items-center"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-semibold">MC311</span>
          </nav>

          <button
            type="button"
            onClick={onGoHome}
            className="mt-1 inline-flex items-center gap-2 text-sm font-medium hover:underline underline-offset-4 min-h-[36px] opacity-90 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </button>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Single Direct Request Form with Describe-It or Full-Form mode */}
            <div className="lg:col-span-7">
              {heroOverride?.kicker?.trim() && (
                <p className="text-xs font-semibold uppercase tracking-wide opacity-85 mb-2">
                  {heroOverride.kicker.trim()}
                </p>
              )}
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.12] tracking-tight focus:outline-none"
              >
                {heroOverride?.title?.trim() || 'What do you need help with?'}
              </h1>
              <p className="mt-3 text-base sm:text-lg opacity-90 leading-relaxed max-w-[58ch]">
                {heroOverride?.subtitle?.trim() ||
                  `Use one simple form for any Montgomery County request—describe it in your own words, or pick directly from all ${REQUEST_CATEGORIES.length} request types.`}
              </p>

              {/* Mode toggle */}
              {!submittedRef && (
                <div
                  role="tablist"
                  aria-label="Choose how to enter your request"
                  className="mt-5 inline-flex p-1 rounded-lg bg-black/20"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={formMode === 'describe'}
                    onClick={() => setFormMode('describe')}
                    className={`min-h-[40px] px-4 py-1.5 rounded-md text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      formMode === 'describe'
                        ? 'surface-card text-primary-ink shadow-sm'
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    Describe it quickly
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={formMode === 'full'}
                    onClick={() => {
                      setFormMode('full');
                      if (!selectedTopic && hasTypedDescription) {
                        setSelectedTopic(detectBestMatch(description).topic);
                      }
                    }}
                    className={`min-h-[40px] px-4 py-1.5 rounded-md text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      formMode === 'full'
                        ? 'surface-card text-primary-ink shadow-sm'
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    Full request form
                  </button>
                </div>
              )}

              {submittedRef ? (
                <div className="mt-6 surface-card border border-hairline rounded-xl p-6 text-primary-ink space-y-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 accent-text shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="text-xl font-semibold text-primary-ink">
                        Request saved:{' '}
                        <span className="font-mono-tabular">{submittedRef}</span>
                      </h2>
                      <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
                        This prototype saved your request in your browser. Track it anytime below.
                        For official county dispatch, dial <strong>311</strong> or{' '}
                        <strong>240-777-0311</strong>.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setLookupQuery(submittedRef);
                        trackSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="btn-civic-primary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                    >
                      View my request
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRef(null);
                        setSelectedTopic('');
                      }}
                      className="btn-civic-secondary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                    >
                      Submit another request
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="mt-4 surface-card border border-hairline rounded-xl p-5 sm:p-6 text-primary-ink space-y-4 shadow-sm"
                >
                  {/* Full-form grouped category selector */}
                  {formMode === 'full' && (
                    <div>
                      <label
                        htmlFor="mc311-category"
                        className="block text-sm font-semibold text-primary-ink mb-1.5"
                      >
                        Request type (all county services)
                      </label>
                      <select
                        id="mc311-category"
                        value={activeRule.topic}
                        onChange={(e) => {
                          setSelectedTopic(e.target.value);
                          setExtraValue('');
                        }}
                        className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg surface-canvas border border-hairline text-sm sm:text-base text-primary-ink"
                      >
                        {GROUP_NAMES.map((groupName) => (
                          <optgroup key={groupName} label={groupName}>
                            {REQUEST_CATEGORIES.filter((r) => r.group === groupName).map((r) => (
                              <option key={r.topic} value={r.topic}>
                                {r.topic} — {r.team}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Plain-language description (always present in both modes) */}
                  <div>
                    <label
                      htmlFor="mc311-desc"
                      className="block text-sm font-semibold text-primary-ink mb-1.5"
                    >
                      Describe your request *
                    </label>
                    <textarea
                      id="mc311-desc"
                      rows={3}
                      maxLength={2000}
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="e.g. Missed blue recycling bin on Tuesday, is a 6% rent increase allowed, or pothole near Old Columbia Pike"
                      className="w-full min-h-[96px] resize-y rounded-lg border border-hairline surface-canvas px-3.5 py-2.5 text-base leading-relaxed text-primary-ink placeholder:text-muted-ink"
                    />
                  </div>

                  {/* Self-Service Instant Answers from site content */}
                  {suggestedAnswers.length > 0 && (
                    <div
                      aria-live="polite"
                      className="surface-canvas border border-hairline rounded-xl p-4 space-y-3"
                    >
                      <div>
                        <p className="text-xs font-medium text-muted-ink">
                          Check before submitting · Answers already on this site
                        </p>
                      </div>
                      <ul className="divide-y divide-[var(--border-hairline)]">
                        {suggestedAnswers.map((ans) => (
                          <li key={ans.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                            <p className="text-sm font-semibold text-primary-ink">{ans.question}</p>
                            <p className="text-xs sm:text-sm text-secondary-ink leading-relaxed">
                              {ans.answer}
                            </p>
                            {ans.officialLink && (
                              <div>
                                <OfficialSourceLink
                                  href={ans.officialLink.url}
                                  label={ans.officialLink.label}
                                />
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenSuggestedAnswer(ans)}
                              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer pt-0.5"
                            >
                              <span>{ans.actionLabel}</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-muted-ink pt-1 border-t border-hairline">
                        Still need county staff to act? Finish and submit the form below.
                      </p>
                    </div>
                  )}

                  {/* Live matched team banner (never blocks submitting) */}
                  {(formMode === 'full' || hasTypedDescription || selectedTopic) && (
                    <div
                      aria-live="polite"
                      className="surface-subtle border border-hairline rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <p className="text-secondary-ink">
                        Routed to <strong className="text-primary-ink">{activeRule.team}</strong>
                        <span aria-hidden="true"> · </span>
                        Typical close:{' '}
                        <strong className="text-primary-ink tabular-nums">
                          {activeRule.typicalTime}
                        </strong>
                      </p>
                      {formMode === 'describe' && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTopic(activeRule.topic);
                            setFormMode('full');
                          }}
                          className="text-xs font-semibold accent-text underline underline-offset-4 cursor-pointer"
                        >
                          Change category
                        </button>
                      )}
                    </div>
                  )}

                  {/* Category-specific optional field (shown cleanly in Full Form mode) */}
                  {formMode === 'full' && activeRule.extraField && (
                    <div>
                      <label
                        htmlFor="mc311-extra"
                        className="block text-sm font-semibold text-primary-ink mb-1.5"
                      >
                        {activeRule.extraField.label} (optional)
                      </label>
                      {activeRule.extraField.options ? (
                        <select
                          id="mc311-extra"
                          value={extraValue}
                          onChange={(e) => setExtraValue(e.target.value)}
                          className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        >
                          <option value="">{activeRule.extraField.placeholder}</option>
                          {activeRule.extraField.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id="mc311-extra"
                          type="text"
                          value={extraValue}
                          onChange={(e) => setExtraValue(e.target.value)}
                          placeholder={activeRule.extraField.placeholder}
                          className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      )}
                    </div>
                  )}

                  {/* Location */}
                  <div>
                    <label
                      htmlFor="mc311-where"
                      className="flex items-center gap-1.5 text-sm font-semibold text-primary-ink mb-1.5"
                    >
                      <MapPin className="w-4 h-4 text-muted-ink" aria-hidden="true" />
                      <span>Where is it? (Address, cross street, or ZIP) *</span>
                    </label>
                    <input
                      id="mc311-where"
                      type="text"
                      maxLength={300}
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="e.g. 101 Monroe Street, Rockville or 20910"
                      className="w-full min-h-[48px] rounded-lg surface-canvas px-3.5 text-sm sm:text-base text-primary-ink placeholder:text-muted-ink border border-hairline"
                    />
                  </div>

                  {/* Optional photo attachment (helpful for road potholes, signs, trees, dumping) */}
                  <div className="surface-subtle border border-hairline rounded-lg p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="mc311-photo"
                        className="flex items-center gap-1.5 text-sm font-semibold text-primary-ink"
                      >
                        <Camera className="w-4 h-4 accent-text" aria-hidden="true" />
                        <span>Attach a photo of the issue (optional)</span>
                      </label>
                      <span className="text-xs text-muted-ink">JPG, PNG, or WebP · Max 10 MB</span>
                    </div>
                    <p className="text-xs text-secondary-ink leading-relaxed">
                      Photos help MCDOT and county crews confirm potholes, blocked sidewalks, downed
                      branches, or damaged signs before dispatching.
                    </p>
                    <input
                      ref={photoInputRef}
                      id="mc311-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handlePhotoChange(e)}
                      className="block w-full text-xs sm:text-sm text-secondary-ink file:mr-3 file:min-h-[38px] file:px-3.5 file:py-1.5 file:rounded-lg file:border file:border-hairline file:bg-white file:text-xs file:font-semibold file:text-primary-ink file:cursor-pointer cursor-pointer"
                    />
                    {photoProcessing && (
                      <p className="text-xs text-muted-ink" role="status">
                        Optimizing photo for attachment…
                      </p>
                    )}
                    {photoError && (
                      <p role="alert" className="text-xs font-medium text-[var(--accent-alert)]">
                        {photoError}
                      </p>
                    )}
                    {photoPreviewUrl && (
                      <div className="flex items-start gap-3 pt-1">
                        <img
                          src={photoPreviewUrl}
                          alt={`Preview of attached photo ${photoName || 'for service request'}`}
                          className="w-24 h-16 object-cover rounded-lg border border-hairline shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-xs font-semibold text-primary-ink truncate">
                            {photoName || 'Attached photo'}
                          </p>
                          <p className="text-[11px] text-muted-ink leading-snug">
                            Saved locally in this prototype; in production attaches directly to your
                            MCDOT / MC311 ticket.
                          </p>
                          <button
                            type="button"
                            onClick={clearAttachedPhoto}
                            className="inline-flex items-center gap-1 text-xs font-semibold accent-text hover:underline cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove photo</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Optional contact + accommodation in Full Form mode, or compact in Describe mode */}
                  {formMode === 'full' && (
                    <>
                      <div>
                        <label
                          htmlFor="mc311-contact"
                          className="block text-sm font-semibold text-primary-ink mb-1.5"
                        >
                          Email or phone for updates (optional)
                        </label>
                        <input
                          id="mc311-contact"
                          type="text"
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="name@example.com or 301-555-0199"
                          className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 cursor-pointer py-0.5">
                        <input
                          type="checkbox"
                          checked={needsAccommodation}
                          onChange={(e) => setNeedsAccommodation(e.target.checked)}
                          className="mt-0.5 w-4 h-4 accent-[var(--accent-primary)] shrink-0"
                        />
                        <span className="text-sm text-secondary-ink">
                          Request language interpretation, TTY/relay callback, or an ADA accommodation.
                        </span>
                      </label>
                    </>
                  )}

                  {formError && (
                    <p role="alert" className="text-sm font-medium text-[var(--accent-alert)]">
                      {formError}
                    </p>
                  )}

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="submit"
                      className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <span>Submit request</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    {formMode === 'describe' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTopic(activeRule.topic);
                          setFormMode('full');
                        }}
                        className="text-xs sm:text-sm font-medium text-secondary-ink underline underline-offset-4 hover:text-primary-ink cursor-pointer"
                      >
                        Add contact info or extra details
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Right: How It Works Card */}
            <aside className="lg:col-span-5 rounded-2xl border border-white/25 bg-black/15 p-6 sm:p-7 space-y-5">
              <h2 className="text-xl font-semibold">How it works</h2>
              <ol className="space-y-3.5 text-base leading-snug">
                <li className="flex items-start gap-3">
                  <span className="font-mono-tabular text-xs font-semibold w-6 h-6 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    <strong>Tell us what you need.</strong> Type it in plain language or select from
                    all {REQUEST_CATEGORIES.length} request categories.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono-tabular text-xs font-semibold w-6 h-6 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    <strong>See the match right away.</strong> We route it to the right county team
                    and display typical resolution time.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono-tabular text-xs font-semibold w-6 h-6 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    <strong>Track it to done.</strong> Use your <span className="font-mono-tabular">MCF-</span>{' '}
                    number anytime below.
                  </span>
                </li>
              </ol>

              <div className="pt-4 border-t border-white/20 space-y-2 text-sm opacity-95">
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <Phone className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    Prefer to talk? Call <strong>311</strong> or <strong>240-777-0311</strong>, Monday
                    to Friday, 7 a.m. to 7 p.m. TTY <strong>301-251-4850</strong> (or 711).
                  </span>
                </p>
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <Globe className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                  <span>Live interpretation available in 150+ languages. Press 2 for Spanish.</span>
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Main Lower Grid: Turnaround Data Table + Track a Request */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* How Long Things Take */}
          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
                How long things take
              </h2>
              <span className="text-xs sm:text-sm text-muted-ink">
                Typical time to close · June 1 to December 16, 2026
              </span>
            </div>

            <dl className="flex flex-wrap gap-x-10 gap-y-4 py-2 border-b border-hairline">
              <div>
                <dt className="text-xs sm:text-sm text-muted-ink">Requests</dt>
                <dd className="mt-0.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-primary-ink">
                  296,923
                </dd>
              </div>
              <div>
                <dt className="text-xs sm:text-sm text-muted-ink">Closed the same day</dt>
                <dd
                  className="mt-0.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums"
                  style={{ color: 'var(--accent-green)' }}
                >
                  59%
                </dd>
              </div>
              <div>
                <dt className="text-xs sm:text-sm text-muted-ink">Closed so far</dt>
                <dd className="mt-0.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-primary-ink">
                  97%
                </dd>
              </div>
            </dl>

            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">
                  Requests and typical time to close by Montgomery County service
                </caption>
                <thead>
                  <tr className="border-b border-hairline text-left text-muted-ink">
                    <th scope="col" className="py-2.5 pr-3 font-semibold">
                      Service
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                      Requests
                    </th>
                    <th scope="col" className="py-2.5 pl-4 font-semibold">
                      Typical time to close
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {TURNAROUND_ROWS.map((row) => {
                    const widthPct = Math.round((row.days / 8) * 100);
                    return (
                      <tr key={row.service} className="hover:bg-black/[0.02]">
                        <th scope="row" className="py-3.5 pr-3 text-left font-semibold text-primary-ink">
                          <button
                            type="button"
                            onClick={() => startWithServiceTopic(row.topic)}
                            className="text-left hover:underline underline-offset-4 cursor-pointer"
                          >
                            {row.service}
                          </button>
                          <span className="block text-xs font-normal text-muted-ink">
                            {row.team}
                          </span>
                        </th>
                        <td className="px-3 py-3.5 text-right tabular-nums text-secondary-ink">
                          {row.requests.toLocaleString('en-US')}
                        </td>
                        <td className="py-3.5 pl-4">
                          {row.days === 0 ? (
                            <span
                              className="font-semibold whitespace-nowrap"
                              style={{ color: 'var(--accent-green)' }}
                            >
                              {row.label}
                            </span>
                          ) : (
                            <span className="flex items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className="hidden sm:block h-2.5 shrink-0 rounded-full"
                                style={{
                                  width: `${Math.max(12, widthPct)}%`,
                                  maxWidth: '120px',
                                  backgroundColor: 'var(--accent-primary)',
                                }}
                              />
                              <span className="whitespace-nowrap font-semibold text-primary-ink tabular-nums">
                                {row.label}
                              </span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-muted-ink leading-relaxed">
              Source: MC311 service requests, Montgomery County open data (data.montgomerycountymd.gov).
              Half of requests close faster than the time shown. Select any row to open it in the
              full form.
            </p>
          </div>

          {/* Track a Request + Key Lines */}
          <div className="lg:col-span-5 space-y-6">
            <section
              ref={trackSectionRef}
              id="track"
              className="surface-card border border-hairline rounded-xl p-6 space-y-4 scroll-mt-24"
            >
              <div>
                <h2 className="font-display text-2xl font-semibold text-primary-ink">
                  Track a request
                </h2>
                <p className="mt-1 text-sm text-secondary-ink">
                  Enter your request number (starts with{' '}
                  <span className="font-mono-tabular">MCF-</span> or{' '}
                  <span className="font-mono-tabular">MC311-</span>) or search your saved items.
                </p>
              </div>

              <div className="relative">
                <label htmlFor="track-id" className="sr-only">
                  Request number
                </label>
                <Search
                  className="w-4 h-4 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="track-id"
                  type="search"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="e.g. MCF-48219"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink tabular-nums"
                />
              </div>

              {filteredRequests.length === 0 ? (
                <p className="text-sm text-muted-ink py-2">
                  {requests.length === 0
                    ? 'No requests saved yet. Use the form above to submit and track a request.'
                    : `No saved requests match "${lookupQuery}".`}
                </p>
              ) : (
                <ul className="divide-y divide-[var(--border-hairline)]">
                  {filteredRequests.map((req) => (
                    <li key={req.id} className="py-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular text-xs font-semibold accent-text">
                          {req.id}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-ink">{req.submittedAt}</span>
                          {onDeleteRequest && (
                            <button
                              type="button"
                              aria-label={`Remove local request ${req.id}`}
                              onClick={() => onDeleteRequest(req.id)}
                              className="min-w-[30px] min-h-[30px] rounded flex items-center justify-center text-muted-ink hover:text-[var(--accent-alert)] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-primary-ink">{req.topic}</p>
                      <p className="text-xs text-secondary-ink">{req.description}</p>
                      {req.photoPreviewUrl && (
                        <div className="pt-1.5 flex items-center gap-2.5">
                          <img
                            src={req.photoPreviewUrl}
                            alt={`Submitted photo for ${req.topic} (${req.id})`}
                            className="w-20 h-14 object-cover rounded-md border border-hairline shrink-0"
                          />
                          <span className="text-xs text-muted-ink truncate">
                            Photo attached{req.photoName ? `: ${req.photoName}` : ''}
                          </span>
                        </div>
                      )}
                      <p className="text-xs text-muted-ink">
                        {req.location} · Status: {req.status}
                        {req.needsAccommodation ? ' · Accommodation requested' : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="surface-card border border-hairline rounded-xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-primary-ink flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-ink" aria-hidden="true" />
                <span>Direct lines &amp; accessibility</span>
              </h2>
              <dl className="space-y-2.5 text-sm tabular-nums">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">In-county 311</dt>
                  <dd className="font-semibold text-primary-ink">311</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">Outside county / mobile</dt>
                  <dd className="font-semibold text-primary-ink">240-777-0311</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">TTY / Hearing relay</dt>
                  <dd className="font-semibold text-primary-ink">301-251-4850</dd>
                </div>
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-hairline">
                  <dt className="text-secondary-ink">Emergency (24/7)</dt>
                  <dd className="font-semibold text-primary-ink">911</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">Police non-emergency</dt>
                  <dd className="font-semibold text-primary-ink">301-279-8000</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">24/7 Crisis Center</dt>
                  <dd className="font-semibold text-primary-ink">240-777-4000</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => onOpenDepartment('dgs')}
                className="btn-civic-secondary w-full min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                ADA Title II Compliance (240-777-6197)
              </button>
            </div>
          </div>
        </div>

        {/* All Request Types Index */}
        <section className="mt-14">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold text-primary-ink">
              Browse all {REQUEST_CATEGORIES.length} request types
            </h2>
            <p className="mt-1.5 text-sm text-secondary-ink">
              Click any item to open it directly in the request form above.
            </p>
          </div>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GROUP_NAMES.map((groupName) => (
              <div
                key={groupName}
                className="surface-card border border-hairline rounded-xl p-5 space-y-3"
              >
                <h3 className="text-sm font-semibold text-primary-ink border-b border-hairline pb-2">
                  {groupName}
                </h3>
                <ul className="space-y-2">
                  {REQUEST_CATEGORIES.filter((r) => r.group === groupName).map((r) => (
                    <li key={r.topic}>
                      <button
                        type="button"
                        onClick={() => startWithServiceTopic(r.topic)}
                        className="w-full text-left flex items-center justify-between gap-2 text-sm text-secondary-ink hover:text-primary-ink py-1 cursor-pointer group"
                      >
                        <span className="group-hover:underline underline-offset-4">{r.topic}</span>
                        <span className="text-xs text-muted-ink whitespace-nowrap shrink-0 tabular-nums">
                          {r.typicalTime}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="mt-14 max-w-4xl">
          <h2 className="font-display text-2xl font-semibold text-primary-ink">
            Common questions about 311
          </h2>
          <div className="mt-5 surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
            {MC311_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 min-h-[56px] hover:bg-black/[0.02] cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-primary-ink">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-muted-ink shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-ink shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-secondary-ink leading-relaxed max-w-[65ch]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </section>
    </div>
  );
}
