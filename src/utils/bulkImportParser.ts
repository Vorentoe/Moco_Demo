import type { RedirectDisposition } from '../types/cms';
import { isValidHttpsImageUrl } from '../lib/countyMedia';

export type ImportContentType = 'news' | 'event' | 'service' | 'department' | 'alert' | 'redirect';

export interface StagedImportRow {
  rowKey: string;
  selected: boolean;
  id: string;
  contentType: ImportContentType;
  disposition: RedirectDisposition;
  departmentId: string;
  title: string;
  summary: string;
  legacyPath: string;
  targetRoute: string;
  category: string;
  date: string;
  phone: string;
  imageUrl: string;
  warnings: string[];
  raw: Record<string, unknown>;
}

export const MAX_IMPORT_BATCH = 25;

function slugifyId(val: string, prefix: string): string {
  const slug = val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  return slug || `${prefix}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeContentType(rawType: string): ImportContentType {
  const t = rawType.toLowerCase().trim();
  if (t.includes('redirect') || t.includes('301') || t.includes('alias')) return 'redirect';
  if (t.includes('alert') || t.includes('notice') || t.includes('advisory')) return 'alert';
  if (t.includes('event') || t.includes('hearing') || t.includes('meeting')) return 'event';
  if (t.includes('dept') || t.includes('department') || t.includes('office') || t.includes('agency')) {
    return 'department';
  }
  if (t.includes('service') || t.includes('program') || t.includes('permit')) return 'service';
  return 'news';
}

function normalizeDisposition(rawDisp: string, contentType: ImportContentType): RedirectDisposition {
  const d = rawDisp.toLowerCase().trim();
  if (d === 'archive' || d === 'archived' || d === 'retire') return 'archive';
  if (d === 'redirect' || d === '301' || d === '302') return 'redirect';
  if (contentType === 'redirect') return 'redirect';
  return 'migrate';
}

function normalizeDepartmentId(rawDept: string, knownDeptIds: Set<string>): string {
  const candidate = rawDept
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '');
  if (candidate && knownDeptIds.has(candidate)) return candidate;
  const fuzzy = Array.from(knownDeptIds).find(
    (id) => candidate && (id.includes(candidate) || candidate.includes(id)),
  );
  return fuzzy || 'pio';
}

function inferTargetRoute(type: ImportContentType, id: string, deptId: string): string {
  switch (type) {
    case 'service':
      return '#services';
    case 'department':
      return `#department/${deptId || id}`;
    case 'news':
    case 'event':
      return '#news-events';
    case 'alert':
      return '#alerts';
    case 'redirect':
      return '#search';
  }
}

function pickStr(obj: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (typeof val === 'number') return String(val);
    if (val && typeof val === 'object' && 'value' in val) {
      const inner = (val as { value?: unknown }).value;
      if (typeof inner === 'string' && inner.trim()) {
        return inner.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      }
    }
    if (val && typeof val === 'object' && 'alias' in val) {
      const alias = (val as { alias?: unknown }).alias;
      if (typeof alias === 'string' && alias.trim()) return alias.trim();
    }
  }
  return '';
}

function parseCSVText(text: string): Record<string, unknown>[] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => cell.trim().length > 0));
  if (nonEmpty.length < 2) return [];

  const headers = nonEmpty[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));
  return nonEmpty.slice(1).map((cells) => {
    const obj: Record<string, unknown> = {};
    headers.forEach((header, idx) => {
      if (header) {
        obj[header] = (cells[idx] ?? '').trim();
      }
    });
    return obj;
  });
}

export function parseBulkImportInput(
  rawText: string,
  knownDeptIds: string[],
): { rows: StagedImportRow[]; format: 'json' | 'drupal-jsonapi' | 'csv'; error?: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { rows: [], format: 'csv', error: 'Paste CSV/JSON data or upload a file to begin.' };
  }

  const deptSet = new Set(knownDeptIds.map((d) => d.toLowerCase()));
  let rawRecords: Record<string, unknown>[] = [];
  let format: 'json' | 'drupal-jsonapi' | 'csv' = 'csv';

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        format = 'json';
        rawRecords = parsed.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
      } else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as { data?: unknown }).data)) {
        format = 'drupal-jsonapi';
        rawRecords = ((parsed as { data: unknown[] }).data || [])
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => {
            const attrs =
              item.attributes && typeof item.attributes === 'object'
                ? (item.attributes as Record<string, unknown>)
                : {};
            return {
              id: item.id,
              type: item.type,
              ...attrs,
            };
          });
      } else {
        return {
          rows: [],
          format: 'json',
          error: 'JSON must be an array of objects or a Drupal JSON:API { "data": [...] } payload.',
        };
      }
    } catch {
      return {
        rows: [],
        format: 'json',
        error: 'Could not parse JSON. Check for missing commas, quotes, or brackets.',
      };
    }
  } else {
    format = 'csv';
    rawRecords = parseCSVText(trimmed);
    if (rawRecords.length === 0) {
      return {
        rows: [],
        format: 'csv',
        error: 'Could not detect CSV rows. Include a header row followed by at least one data row.',
      };
    }
  }

  const seenIds = new Set<string>();
  const rows: StagedImportRow[] = rawRecords.map((rec, index) => {
    const rawType = pickStr(rec, ['type', 'contenttype', 'content_type', 'bundle', 'kind']);
    const contentType = normalizeContentType(rawType);
    const rawDisp = pickStr(rec, ['disposition', 'action', 'rot_status', 'migration_action']);
    const disposition = normalizeDisposition(rawDisp, contentType);

    const title = pickStr(rec, ['title', 'name', 'label', 'headline']);
    const summary = pickStr(rec, [
      'summary',
      'deck',
      'shortdesc',
      'short_desc',
      'description',
      'detail',
      'mission',
      'body',
    ]);
    const legacyPath = pickStr(rec, ['legacypath', 'legacy_path', 'old_url', 'old_path', 'path', 'alias', 'source']);
    const rawDept = pickStr(rec, ['departmentid', 'department_id', 'department', 'dept', 'office']);
    const departmentId = normalizeDepartmentId(rawDept, deptSet);

    const rawId = pickStr(rec, ['id', 'slug', 'nid']);
    const id = slugifyId(rawId || title || legacyPath, contentType === 'redirect' ? 'redir' : contentType);

    const targetRoute =
      pickStr(rec, ['targetroute', 'target_route', 'new_url', 'new_route', 'target', 'redirect']) ||
      inferTargetRoute(contentType, id, departmentId);

    const category = pickStr(rec, ['category', 'topic', 'section']) || '';
    const date = pickStr(rec, ['date', 'datedisplay', 'date_display', 'effectivedate', 'effective_date']) || 'December 2026';
    const phone = pickStr(rec, ['phone', 'telephone', 'contact_phone']) || '311';
    const imageUrl = pickStr(rec, ['imageurl', 'image_url', 'photo_url', 'image']) || '';

    const warnings: string[] = [];
    if (contentType === 'redirect' && !legacyPath) {
      warnings.push('Missing legacy path');
    } else if (contentType !== 'redirect' && !title) {
      warnings.push('Missing title');
    }
    if (rawDept && !deptSet.has(rawDept.toLowerCase().trim()) && departmentId === 'pio') {
      warnings.push(`Unrecognized dept "${rawDept}" (tagged pio)`);
    }
    if (imageUrl && !isValidHttpsImageUrl(imageUrl)) {
      warnings.push('Photo URL ignored unless https://');
    }
    if (seenIds.has(id)) {
      warnings.push(`Duplicate ID "${id}" in batch`);
    }
    seenIds.add(id);

    return {
      rowKey: `row-${index}-${id}`,
      selected: index < MAX_IMPORT_BATCH && warnings.length === 0,
      id,
      contentType,
      disposition,
      departmentId,
      title: title || legacyPath || `Untitled row ${index + 1}`,
      summary,
      legacyPath: legacyPath ? (legacyPath.startsWith('/') || legacyPath.startsWith('http') ? legacyPath : `/${legacyPath}`) : '',
      targetRoute,
      category,
      date,
      phone,
      imageUrl: imageUrl && isValidHttpsImageUrl(imageUrl) ? imageUrl : '',
      warnings,
      raw: rec,
    };
  });

  return { rows, format };
}

export const SAMPLE_CSV_TEMPLATE = `type,title,summary,department_id,legacy_path,target_route,disposition,category,date
service,Senior Property Tax Credit Guide,Check eligibility and apply for Montgomery County homeowner and senior tax credits.,finance,/finance/taxes/credit-info,#services,migrate,payments,Dec 2026
news,Holiday Leaf Collection Extended in Silver Spring,Extra vacuum collection routes added following December storms.,dot,/dot/news/leaf-collection-2026,#news-events,migrate,Transportation,December 2026
event,Public Budget Listening Session,Share priorities for FY28 county services with County leadership.,pio,/budget/fy28-listening,#news-events,migrate,hearing,Jan 14 2027
redirect,Legacy 2019 Press Release Archive,,pio,/news/2019/press-archive,#search,redirect,,
news,Archived FY22 Stormwater Progress Report,Historical compliance summary preserved for search reference.,dep,/dep/water/fy22-stormwater-report,#search,archive,Environment,June 2022`;

export const SAMPLE_DRUPAL_JSON_TEMPLATE = JSON.stringify(
  {
    data: [
      {
        id: 'node-rental-help-2026',
        type: 'node--service',
        attributes: {
          title: 'Emergency Rental Assistance Intake',
          summary: 'Income-eligible Montgomery County tenants can request short-term rent arrears assistance.',
          department_id: 'dhhs',
          path: { alias: '/dhhs/housing/rental-assistance' },
          category: 'health',
          disposition: 'migrate',
        },
      },
      {
        id: 'node-library-sunday-hours',
        type: 'node--news',
        attributes: {
          title: 'Sunday Library Hours Expanded at Five Branches',
          deck: 'Additional weekend study rooms and assistive tech access begin next month.',
          department_id: 'mcpl',
          path: { alias: '/mcpl/about/sunday-hours' },
          category: 'Community',
          date: 'December 2026',
          disposition: 'migrate',
        },
      },
      {
        id: 'node-old-permits-pdf',
        type: 'node--redirect',
        attributes: {
          title: 'Legacy Permits Fee Sheet (2020)',
          legacy_path: '/dps/resources/2020-fee-sheet.pdf',
          target_route: '#services',
          department_id: 'dps',
          disposition: 'redirect',
        },
      },
    ],
  },
  null,
  2,
);
