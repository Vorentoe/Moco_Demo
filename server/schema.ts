import {
  FEEDBACK_CONTACT_MAX,
  FEEDBACK_LANGUAGES,
  FEEDBACK_MESSAGE_MAX,
  FEEDBACK_STATUSES,
} from '../src/utils/feedback.ts';

/**
 * Single definition of every stored collection. It drives the Postgres tables,
 * the request validation and the role checks, so the three cannot drift apart.
 * security_spec.md describes the rules these limits and permissions follow.
 */

export type FieldSpec = { optional?: boolean } & (
  | { type: 'text'; min?: number; max: number; format?: 'id' | 'isoDate' | 'https' | 'imageKey' }
  | { type: 'enum'; values: readonly string[] }
  | { type: 'int'; min: number; max: number; values?: readonly number[] }
  | { type: 'bool' }
  | { type: 'list'; maxItems: number; maxItemLen: number }
);

/** Who may create and edit records. Deleting is always admin-only. */
export type WritePolicy =
  | 'admin' // admins only
  | 'department' // admins, plus editors (and status-only reviewers) of the record's department
  | 'own-department' // admins create; editors of the department the record describes may edit
  | 'audit' // any staff member may append; nobody may edit or delete
  | 'feedback' // residents send it through POST /feedback; only admins read or change it
  | 'staff-request'; // anyone verified may file their own; admins set the status

export interface CollectionSpec {
  idMax: number;
  policy: WritePolicy;
  fields: Record<string, FieldSpec>;
  /** Server-stamped columns, in addition to id and created_at. */
  stamps: { creator?: string; updater?: string; updatedAt: boolean };
  /** SQL condition for rows the public may read. Omit for non-public collections. */
  publicWhere?: string;
  /** Who may list every row. */
  listAll: 'staff' | 'admin';
  orderBy: string;
  /** The only fields an update may change, when narrower than `fields`. */
  updatable?: readonly string[];
}

const text = (max: number, min = 1): FieldSpec => ({ type: 'text', min, max });
const optText = (max: number): FieldSpec => ({ type: 'text', max, optional: true });
const deptId: FieldSpec = { type: 'text', min: 1, max: 64, format: 'id' };
const isoDate: FieldSpec = { type: 'text', max: 10, format: 'isoDate', optional: true };
const httpsUrl: FieldSpec = { type: 'text', max: 500, format: 'https', optional: true };
const imageKey: FieldSpec = { type: 'text', max: 64, format: 'imageKey', optional: true };
const bool: FieldSpec = { type: 'bool' };
const list = (maxItems: number, maxItemLen: number): FieldSpec => ({ type: 'list', maxItems, maxItemLen });
const oneOf = (...values: string[]): FieldSpec => ({ type: 'enum', values });
const status = oneOf('draft', 'review', 'published', 'archived');
const role = oneOf('admin', 'editor', 'reviewer');

const lifecycle = { reviewDueDate: isoDate, expiresAt: isoDate };

const content = {
  stamps: { creator: 'authorId', updater: 'updatedBy', updatedAt: true },
  publicWhere: `"status" = 'published'`,
  listAll: 'staff' as const,
  orderBy: '"id"',
};

export const COLLECTIONS: Record<string, CollectionSpec> = {
  cms_alerts: {
    ...content,
    idMax: 128,
    policy: 'admin',
    fields: {
      level: oneOf('Notice', 'Advisory'),
      title: text(200),
      detail: text(600),
      effectiveDate: text(60),
      actionText: text(80),
      targetSection: text(120),
      status,
      ...lifecycle,
      updatedByName: text(120),
    },
  },
  cms_news: {
    ...content,
    idMax: 128,
    policy: 'department',
    fields: {
      departmentId: deptId,
      title: text(220),
      deck: text(500),
      body: list(30, 1200),
      category: text(80),
      date: text(60),
      readTime: text(40),
      department: text(80),
      imageKey,
      imageUrl: httpsUrl,
      imageAlt: optText(300),
      featured: bool,
      status,
      ...lifecycle,
      updatedByName: text(120),
    },
  },
  cms_events: {
    ...content,
    idMax: 128,
    policy: 'department',
    fields: {
      departmentId: deptId,
      title: text(220),
      dateDisplay: text(60),
      isoStart: text(32, 8),
      isoEnd: text(32, 8),
      timeDisplay: text(60),
      location: text(240),
      category: oneOf('hearing', 'community', 'library', 'recreation'),
      categoryLabel: text(60),
      summary: text(800),
      accessibility: text(300),
      status,
      ...lifecycle,
      updatedByName: text(120),
    },
  },
  cms_services: {
    ...content,
    idMax: 128,
    policy: 'department',
    fields: {
      departmentId: deptId,
      title: text(180),
      shortDesc: text(300),
      category: oneOf('payments', 'property', 'transit', 'health', 'parks', 'business', 'jobs'),
      categoryLabel: text(80),
      departmentName: text(120),
      estimatedTime: text(80),
      fee: text(120),
      summary: text(1200),
      steps: list(20, 300),
      requiredDocs: list(20, 200),
      phone: text(60),
      tty: optText(60),
      hours: text(120),
      onlineAvailable: bool,
      actionLabel: text(80),
      keywords: list(30, 80),
      mc311Topic: optText(120),
      status,
      ...lifecycle,
      updatedByName: text(120),
    },
  },
  cms_departments: {
    ...content,
    idMax: 64,
    policy: 'own-department',
    fields: {
      name: text(160),
      abbreviation: text(32),
      mission: text(500),
      phone: text(80),
      tty: text(80),
      email: text(160),
      address: text(240),
      hours: text(160),
      servicesCount: { type: 'int', min: 0, max: 500 },
      category: text(80),
      overview: optText(1600),
      accessibilityNote: optText(400),
      languagesNote: optText(400),
      responseNote: optText(400),
      heroImageKey: imageKey,
      heroImageUrl: httpsUrl,
      heroImageAlt: optText(300),
      status,
      updatedByName: text(120),
    },
  },
  cms_documents: {
    ...content,
    idMax: 128,
    policy: 'department',
    fields: {
      departmentId: deptId,
      title: text(220),
      docType: oneOf('pdf', 'form', 'policy', 'media'),
      departmentName: text(120),
      summary: text(500),
      extractedText: optText(4000),
      fileUrl: httpsUrl,
      fileName: optText(160),
      fileSizeLabel: optText(40),
      altText: text(300),
      wcagVerified: bool,
      status,
      ...lifecycle,
      updatedByName: text(120),
    },
  },
  cms_hub_media: {
    ...content,
    idMax: 64,
    policy: 'department',
    fields: {
      departmentId: deptId,
      hubLabel: text(140),
      imageKey,
      imageUrl: httpsUrl,
      imageAlt: text(300),
      caption: optText(240),
      status,
      updatedByName: text(120),
    },
  },
  cms_page_layouts: {
    ...content,
    idMax: 64,
    policy: 'department',
    fields: {
      departmentId: deptId,
      pageTitle: text(140),
      heroKicker: optText(120),
      heroTitle: optText(200),
      heroSubtitle: optText(500),
      heroImageKey: imageKey,
      heroImageUrl: httpsUrl,
      heroImageAlt: optText(300),
      heroCaption: optText(240),
      blocksJson: text(24000, 2),
      blockCount: { type: 'int', min: 0, max: 12 },
      status,
      updatedByName: text(120),
    },
  },
  cms_redirects: {
    idMax: 128,
    policy: 'admin',
    stamps: { creator: 'createdBy', updater: 'updatedBy', updatedAt: true },
    publicWhere: '"status_code" = 301',
    listAll: 'staff',
    orderBy: '"updated_at" DESC',
    fields: {
      legacyPath: text(300),
      targetRoute: text(300),
      departmentId: deptId,
      disposition: oneOf('migrate', 'redirect', 'archive'),
      statusCode: { type: 'int', min: 301, max: 410, values: [301, 302, 410] },
      note: optText(300),
    },
  },
  cms_revisions: {
    idMax: 128,
    policy: 'audit',
    stamps: { creator: 'editorUid', updatedAt: false },
    listAll: 'staff',
    orderBy: '"created_at" DESC',
    fields: {
      editorName: text(120),
      contentType: oneOf(
        'alert', 'news', 'event', 'service', 'department', 'staff',
        'seed', 'redirect', 'document', 'hub_media', 'page_layout',
      ),
      docId: { type: 'text', min: 1, max: 128, format: 'id' },
      title: text(240),
      action: text(80),
    },
  },
  admins: {
    idMax: 128,
    policy: 'admin',
    stamps: { creator: 'grantedBy', updatedAt: false },
    listAll: 'admin',
    orderBy: '"id"',
    updatable: [],
    fields: { email: text(160, 3), displayName: text(120) },
  },
  staff_users: {
    idMax: 128,
    policy: 'admin',
    stamps: { updatedAt: true },
    listAll: 'admin',
    orderBy: '"id"',
    fields: {
      email: text(160, 3),
      displayName: text(120),
      role,
      departmentId: deptId,
      active: bool,
    },
  },
  page_feedback: {
    idMax: 64,
    policy: 'feedback',
    stamps: { updatedAt: true },
    listAll: 'admin',
    // Finished notes last, so the row limit never hides open ones behind them.
    orderBy: `("status" = 'done'), "created_at" DESC`,
    updatable: ['status', 'staffNote', 'handledByName'],
    fields: {
      pageKey: text(120),
      pageLabel: text(160),
      language: oneOf(...FEEDBACK_LANGUAGES),
      message: text(FEEDBACK_MESSAGE_MAX, 3),
      contact: optText(FEEDBACK_CONTACT_MAX),
      status: oneOf(...FEEDBACK_STATUSES),
      staffNote: optText(1000),
      handledByName: optText(120),
    },
  },
  staff_requests: {
    idMax: 128,
    policy: 'staff-request',
    stamps: { updatedAt: true },
    listAll: 'admin',
    orderBy: '"id"',
    updatable: ['status'],
    fields: {
      email: text(160, 3),
      displayName: text(120),
      requestedDepartmentId: deptId,
      reason: text(400),
      status: oneOf('pending', 'approved', 'declined'),
    },
  },
};

export function getCollection(name: string): CollectionSpec | undefined {
  return Object.hasOwn(COLLECTIONS, name) ? COLLECTIONS[name] : undefined;
}

export const toColumn = (field: string) => field.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function isValidId(id: unknown, max = 128): id is string {
  return typeof id === 'string' && id.length <= max && ID_PATTERN.test(id);
}

/** Postgres text columns cannot hold NUL characters. */
const isText = (v: unknown): v is string => typeof v === 'string' && !v.includes('\u0000');

function fieldProblem(spec: FieldSpec, value: unknown): string | null {
  if (value === undefined || value === null) return spec.optional ? null : 'is required';
  switch (spec.type) {
    case 'bool':
      return typeof value === 'boolean' ? null : 'must be true or false';
    case 'enum':
      return spec.values.includes(value as string) ? null : `must be one of ${spec.values.join(', ')}`;
    case 'int':
      if (!Number.isInteger(value)) return 'must be a whole number';
      if (spec.values && !spec.values.includes(value as number)) return `must be one of ${spec.values.join(', ')}`;
      return (value as number) >= spec.min && (value as number) <= spec.max
        ? null
        : `must be between ${spec.min} and ${spec.max}`;
    case 'list':
      if (!Array.isArray(value) || !value.every(isText)) return 'must be a list of text';
      if (value.length > spec.maxItems) return `must have at most ${spec.maxItems} items`;
      return value.every((v) => v.length <= spec.maxItemLen)
        ? null
        : `items must be at most ${spec.maxItemLen} characters`;
    case 'text': {
      if (!isText(value)) return 'must be text';
      if (value.length < (spec.min ?? 0) || value.length > spec.max) {
        return `must be ${spec.min ?? 0} to ${spec.max} characters`;
      }
      if (value === '') return null;
      if (spec.format === 'id' && !ID_PATTERN.test(value)) return 'has invalid characters';
      if (spec.format === 'imageKey' && !ID_PATTERN.test(value)) return 'has invalid characters';
      if (spec.format === 'isoDate' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'must be YYYY-MM-DD';
      if (spec.format === 'https' && !/^https:\/\/.+/.test(value)) return 'must start with https://';
      return null;
    }
  }
}

/** Returns the first problem with a complete record, or null when it is valid. */
export function recordProblem(spec: CollectionSpec, data: Record<string, unknown>): string | null {
  for (const key of Object.keys(data)) {
    if (!Object.hasOwn(spec.fields, key)) return `"${key}" is not an accepted field`;
  }
  for (const [key, field] of Object.entries(spec.fields)) {
    const problem = fieldProblem(field, data[key]);
    if (problem) return `"${key}" ${problem}`;
  }
  return null;
}

export function createTableSql(name: string, spec: CollectionSpec): string {
  const cols = ['"id" text PRIMARY KEY'];
  for (const [key, field] of Object.entries(spec.fields)) {
    const type = { text: 'text', enum: 'text', int: 'integer', bool: 'boolean', list: 'jsonb' }[field.type];
    cols.push(`"${toColumn(key)}" ${type}${field.optional ? '' : ' NOT NULL'}`);
  }
  if (spec.stamps.creator) cols.push(`"${toColumn(spec.stamps.creator)}" text NOT NULL`);
  if (spec.stamps.updater) cols.push(`"${toColumn(spec.stamps.updater)}" text NOT NULL`);
  cols.push('"created_at" timestamptz NOT NULL DEFAULT now()');
  if (spec.stamps.updatedAt) cols.push('"updated_at" timestamptz NOT NULL DEFAULT now()');
  return `CREATE TABLE IF NOT EXISTS "${name}" (\n  ${cols.join(',\n  ')}\n)`;
}
