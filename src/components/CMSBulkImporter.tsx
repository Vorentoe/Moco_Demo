import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  CMSDepartment,
  CMSRedirectRecord,
  RedirectDisposition,
  WorkflowStatus,
} from '../types/cms';
import type { EventCategory, ServiceCategory } from '../types/county';
import {
  deleteRedirectFromFirestore,
  loadRedirectsFromFirestore,
  saveAlertToFirestore,
  saveDepartmentToFirestore,
  saveEventToFirestore,
  saveNewsToFirestore,
  saveRedirectToFirestore,
  saveServiceToFirestore,
  type EditorActor,
} from '../services/cmsFirestore';
import { getReadableErrorMessage } from '../lib/firebase';
import {
  MAX_IMPORT_BATCH,
  parseBulkImportInput,
  SAMPLE_CSV_TEMPLATE,
  SAMPLE_DRUPAL_JSON_TEMPLATE,
  type ImportContentType,
  type StagedImportRow,
} from '../utils/bulkImportParser';

interface CMSBulkImporterProps {
  departments: CMSDepartment[];
  actor: EditorActor;
  isAdmin: boolean;
  canEditDept: (deptId: string) => boolean;
  existingIds: {
    alerts: Set<string>;
    news: Set<string>;
    events: Set<string>;
    services: Set<string>;
    departments: Set<string>;
  };
  onImportComplete: () => Promise<void>;
  onFlash: (message: string) => void;
}

const VALID_SERVICE_CATS: Exclude<ServiceCategory, 'all'>[] = [
  'payments',
  'property',
  'transit',
  'health',
  'parks',
  'business',
  'jobs',
];

const VALID_EVENT_CATS: Exclude<EventCategory, 'all'>[] = [
  'hearing',
  'community',
  'library',
  'recreation',
];

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function CMSBulkImporter({
  departments,
  actor,
  isAdmin,
  canEditDept,
  existingIds,
  onImportComplete,
  onFlash,
}: CMSBulkImporterProps) {
  const [rawInput, setRawInput] = useState('');
  const [sourceFormat, setSourceFormat] = useState<string>('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [stagedRows, setStagedRows] = useState<StagedImportRow[]>([]);
  const [defaultStatus, setDefaultStatus] = useState<WorkflowStatus>('draft');
  const [bulkDeptId, setBulkDeptId] = useState<string>('');
  const [committing, setCommitting] = useState(false);
  const [commitReport, setCommitReport] = useState<{
    succeeded: number;
    redirectsSaved: number;
    failed: { label: string; reason: string }[];
  } | null>(null);

  // Saved Firestore redirects state
  const [redirects, setRedirects] = useState<CMSRedirectRecord[]>([]);
  const [redirectsLoading, setRedirectsLoading] = useState(false);
  const [redirectsError, setRedirectsError] = useState<string | null>(null);
  const [redirectFilter, setRedirectFilter] = useState('');
  const [newLegacyPath, setNewLegacyPath] = useState('');
  const [newTargetRoute, setNewTargetRoute] = useState('#services');
  const [newDeptId, setNewDeptId] = useState('pio');
  const [newStatusCode, setNewStatusCode] = useState<301 | 302 | 410>(301);
  const [newNote, setNewNote] = useState('');
  const [savingRedirect, setSavingRedirect] = useState(false);

  const deptIds = useMemo(() => departments.map((d) => d.id), [departments]);
  const deptNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of departments) map.set(d.id, d.name);
    return map;
  }, [departments]);

  const loadRedirects = useCallback(async () => {
    setRedirectsLoading(true);
    setRedirectsError(null);
    try {
      const list = await loadRedirectsFromFirestore();
      setRedirects(list);
    } catch (err) {
      setRedirectsError(getReadableErrorMessage(err));
    } finally {
      setRedirectsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRedirects();
  }, [loadRedirects]);

  const handleParse = (text: string) => {
    setParseError(null);
    setCommitReport(null);
    const result = parseBulkImportInput(text, deptIds);
    if (result.error) {
      setParseError(result.error);
      setStagedRows([]);
      setSourceFormat('');
      return;
    }
    setSourceFormat(
      result.format === 'drupal-jsonapi'
        ? 'Drupal JSON:API'
        : result.format === 'json'
          ? 'JSON array'
          : 'CSV',
    );
    setStagedRows(result.rows);
  };

  const handleFileUpload = (file: File | null) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setParseError('File is larger than 2 MB. Split large Drupal exports into smaller department batches.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawInput(text);
      handleParse(text);
    };
    reader.onerror = () => setParseError('Could not read the selected file.');
    reader.readAsText(file);
  };

  const updateRow = (rowKey: string, patch: Partial<StagedImportRow>) => {
    setStagedRows((prev) => prev.map((r) => (r.rowKey === rowKey ? { ...r, ...patch } : r)));
  };

  const selectedRows = stagedRows.filter((r) => r.selected);

  const applyBulkDept = () => {
    if (!bulkDeptId) return;
    setStagedRows((prev) => prev.map((r) => (r.selected ? { ...r, departmentId: bulkDeptId } : r)));
  };

  const applyBulkDisposition = (disp: RedirectDisposition) => {
    setStagedRows((prev) => prev.map((r) => (r.selected ? { ...r, disposition: disp } : r)));
  };

  const handleCommitBatch = async () => {
    if (selectedRows.length === 0) return;
    if (selectedRows.length > MAX_IMPORT_BATCH) {
      setParseError(`Please select at most ${MAX_IMPORT_BATCH} rows per import run.`);
      return;
    }

    setCommitting(true);
    setCommitReport(null);
    let succeeded = 0;
    let redirectsSaved = 0;
    const failed: { label: string; reason: string }[] = [];

    for (const row of selectedRows) {
      try {
        if (row.disposition === 'redirect' || row.contentType === 'redirect') {
          if (!isAdmin) {
            throw new Error('Only Site Admins can save redirect rules.');
          }
          if (!row.legacyPath) {
            throw new Error('Missing legacy URL path.');
          }
          await saveRedirectToFirestore(
            {
              legacyPath: row.legacyPath,
              targetRoute: row.targetRoute || '#search',
              departmentId: row.departmentId,
              disposition: 'redirect',
              statusCode: 301,
              note: row.title,
            },
            actor,
            false,
          );
          redirectsSaved++;
          continue;
        }

        if (!canEditDept(row.departmentId)) {
          throw new Error(`No edit permission for department "${row.departmentId}".`);
        }

        const effectiveStatus: WorkflowStatus =
          row.disposition === 'archive' ? 'archived' : defaultStatus;
        const deptName = deptNameMap.get(row.departmentId) || 'Montgomery County';

        if (row.contentType === 'alert') {
          if (!isAdmin) throw new Error('Only Site Admins can import county-wide alert banners.');
          await saveAlertToFirestore(
            {
              id: row.id,
              level: 'Notice',
              title: row.title,
              detail: row.summary || 'Imported county notice.',
              effectiveDate: row.date,
              actionText: 'Learn more',
              targetSection: row.targetRoute || '#alerts',
            },
            effectiveStatus,
            actor,
            existingIds.alerts.has(row.id),
          );
        } else if (row.contentType === 'news') {
          await saveNewsToFirestore(
            {
              id: row.id,
              title: row.title,
              deck: row.summary || 'Imported county update.',
              body: [row.summary || 'Details migrated from Montgomery County legacy portal.'],
              category: row.category || 'Government',
              date: row.date,
              readTime: '2 min read',
              department: row.departmentId.toUpperCase(),
              imageUrl: row.imageUrl || undefined,
              imageAlt: row.imageUrl ? row.title : '',
              featured: false,
            },
            row.departmentId,
            effectiveStatus,
            actor,
            existingIds.news.has(row.id),
          );
        } else if (row.contentType === 'event') {
          const catCandidate = row.category.toLowerCase() as Exclude<EventCategory, 'all'>;
          const cat = VALID_EVENT_CATS.includes(catCandidate) ? catCandidate : 'community';
          await saveEventToFirestore(
            {
              id: row.id,
              title: row.title,
              dateDisplay: row.date,
              isoStart: '20270204T183000',
              isoEnd: '20270204T200000',
              timeDisplay: '6:00 PM',
              location: 'Rockville, MD',
              category: cat,
              categoryLabel: cat.charAt(0).toUpperCase() + cat.slice(1),
              summary: row.summary || 'Imported public event.',
              accessibility: 'Step-free entrance · Accommodations on request',
            },
            row.departmentId,
            effectiveStatus,
            actor,
            existingIds.events.has(row.id),
          );
        } else if (row.contentType === 'service') {
          const catCandidate = row.category.toLowerCase() as Exclude<ServiceCategory, 'all'>;
          const cat = VALID_SERVICE_CATS.includes(catCandidate) ? catCandidate : 'payments';
          await saveServiceToFirestore(
            {
              id: row.id,
              title: row.title,
              shortDesc: row.summary || 'Imported resident service guide.',
              category: cat,
              categoryLabel: cat.charAt(0).toUpperCase() + cat.slice(1),
              departmentId: row.departmentId,
              departmentName: deptName,
              estimatedTime: '5–10 minutes',
              fee: 'Varies',
              summary: row.summary || 'Imported resident service guide.',
              steps: ['Review eligibility and requirements.', 'Complete online or call MC311.'],
              requiredDocs: ['Valid identification (if required)'],
              phone: row.phone || '311',
              tty: '711',
              hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
              onlineAvailable: true,
              actionLabel: 'View guide',
              keywords: [row.title.toLowerCase(), row.departmentId],
            },
            effectiveStatus,
            actor,
            existingIds.services.has(row.id),
          );
        } else if (row.contentType === 'department') {
          if (!isAdmin && !existingIds.departments.has(row.id)) {
            throw new Error('Only Site Admins can create new department profiles.');
          }
          await saveDepartmentToFirestore(
            {
              id: row.id,
              name: row.title,
              abbreviation: row.id.toUpperCase().slice(0, 12),
              mission: row.summary || 'Public service mission.',
              phone: row.phone || '311',
              tty: '711',
              email: 'mc311@montgomerycountymd.gov',
              address: '101 Monroe Street, Rockville, MD 20850',
              hours: 'Mon–Fri, 8:30 AM – 5:00 PM',
              servicesCount: 0,
              category: row.category || 'Operations',
            },
            effectiveStatus,
            actor,
            existingIds.departments.has(row.id),
          );
        }

        succeeded++;

        // Automatically record legacy URL redirect for migrated pages when admin
        if (isAdmin && row.legacyPath) {
          await saveRedirectToFirestore(
            {
              legacyPath: row.legacyPath,
              targetRoute: row.targetRoute || '#search',
              departmentId: row.departmentId,
              disposition: row.disposition,
              statusCode: 301,
              note: `Migrated ${row.contentType}: ${row.title}`,
            },
            actor,
            false,
          );
          redirectsSaved++;
        }
      } catch (err) {
        failed.push({
          label: row.title || row.id,
          reason: getReadableErrorMessage(err),
        });
      }
    }

    setCommitReport({ succeeded, redirectsSaved, failed });
    if (succeeded > 0 || redirectsSaved > 0) {
      await onImportComplete();
      await loadRedirects();
      onFlash(`Imported ${succeeded} CMS record(s) and saved ${redirectsSaved} redirect rule(s).`);
    }
    setCommitting(false);
  };

  const handleAddManualRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLegacyPath.trim()) return;
    setSavingRedirect(true);
    try {
      await saveRedirectToFirestore(
        {
          legacyPath: newLegacyPath.trim().startsWith('/')
            ? newLegacyPath.trim()
            : `/${newLegacyPath.trim()}`,
          targetRoute: newTargetRoute.trim() || '#search',
          departmentId: newDeptId,
          disposition: newStatusCode === 410 ? 'archive' : 'redirect',
          statusCode: newStatusCode,
          note: newNote.trim(),
        },
        actor,
        false,
      );
      setNewLegacyPath('');
      setNewNote('');
      await loadRedirects();
      onFlash('Saved redirect mapping to database.');
    } catch (err) {
      setRedirectsError(getReadableErrorMessage(err));
    } finally {
      setSavingRedirect(false);
    }
  };

  const filteredRedirects = useMemo(() => {
    const q = redirectFilter.trim().toLowerCase();
    if (!q) return redirects;
    return redirects.filter(
      (r) =>
        r.legacyPath.toLowerCase().includes(q) ||
        r.targetRoute.toLowerCase().includes(q) ||
        r.departmentId.toLowerCase().includes(q) ||
        (r.note || '').toLowerCase().includes(q),
    );
  }, [redirects, redirectFilter]);

  const exportRedirectsCSV = () => {
    const lines = [
      'legacy_path,target_route,status_code,disposition,department_id,note',
      ...redirects.map((r) =>
        [
          r.legacyPath,
          r.targetRoute,
          r.statusCode,
          r.disposition,
          r.departmentId,
          `"${(r.note || '').replace(/"/g, '""')}"`,
        ].join(','),
      ),
    ];
    downloadTextFile('moco-redirects.csv', lines.join('\n'), 'text/csv');
  };

  const exportRedirectsNginx = () => {
    const lines = redirects
      .filter((r) => r.statusCode !== 410)
      .map((r) => `rewrite ^${r.legacyPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$ /${r.targetRoute.replace(/^#/, '#')} ${r.statusCode === 302 ? 'redirect' : 'permanent'};`);
    downloadTextFile(
      'moco-redirects.nginx.conf',
      `# Montgomery County Maryland Legacy Drupal Redirect Map\n${lines.join('\n')}\n`,
      'text/plain',
    );
  };

  return (
    <div className="space-y-8">
      {/* Step 1: Upload / Paste */}
      <section className="surface-card border border-hairline rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-muted-ink">
              Staged Migration Pipeline · Drupal JSON:API, JSON &amp; CSV
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-primary-ink">
              Bulk Import &amp; ROT Triage
            </h2>
            <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
              Stage exported county pages before publishing. Tag each item by department, choose whether to <strong>Migrate</strong>, <strong>Archive</strong>, or <strong>Redirect (301)</strong>, and review warnings before writing to your live database (max {MAX_IMPORT_BATCH} rows per commit).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setRawInput(SAMPLE_CSV_TEMPLATE);
                handleParse(SAMPLE_CSV_TEMPLATE);
              }}
              className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Load sample CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRawInput(SAMPLE_DRUPAL_JSON_TEMPLATE);
                handleParse(SAMPLE_DRUPAL_JSON_TEMPLATE);
              }}
              className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Load Drupal JSON:API sample</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 space-y-2">
            <label htmlFor="bulk-import-input" className="block text-xs font-semibold text-primary-ink">
              Paste CSV, JSON array, or Drupal JSON:API export
            </label>
            <textarea
              id="bulk-import-input"
              rows={6}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="type,title,summary,department_id,legacy_path,target_route,disposition"
              className="w-full p-3 rounded-lg surface-canvas border border-hairline text-xs font-mono text-primary-ink leading-relaxed"
            />
          </div>
          <div className="lg:col-span-4 flex flex-col justify-between gap-3">
            <label className="surface-subtle border border-dashed border-[var(--border-strong)] rounded-xl p-5 flex flex-col items-center justify-center text-center gap-2 cursor-pointer hover:opacity-90 min-h-[120px]">
              <Upload className="w-5 h-5 accent-text" aria-hidden="true" />
              <span className="text-sm font-semibold text-primary-ink">Upload .csv or .json file</span>
              <span className="text-xs text-muted-ink">Max 2 MB per batch file</span>
              <input
                type="file"
                accept=".csv,.json,text/csv,application/json"
                onChange={(e) => handleFileUpload(e.target.files?.[0] || null)}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => handleParse(rawInput)}
              className="btn-civic-primary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Parse &amp; Stage Preview
            </button>
          </div>
        </div>

        {parseError && (
          <div
            role="alert"
            className="surface-subtle border border-hairline rounded-lg p-3.5 text-sm text-primary-ink flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
            <span>{parseError}</span>
          </div>
        )}
      </section>

      {/* Step 2: Staged Preview & Batch Controls */}
      {stagedRows.length > 0 && (
        <section className="surface-card border border-hairline rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-hairline">
            <div>
              <h3 className="text-lg font-semibold text-primary-ink">
                Staged Review Table ({stagedRows.length} parsed · {selectedRows.length} selected)
              </h3>
              <p className="text-xs text-muted-ink">
                Detected format: <strong className="text-primary-ink">{sourceFormat}</strong>
                {stagedRows.length > MAX_IMPORT_BATCH && (
                  <span> · Only first {MAX_IMPORT_BATCH} rows auto-selected to protect write quotas.</span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="bulk-status-select" className="text-xs font-medium text-muted-ink">
                Import as:
              </label>
              <select
                id="bulk-status-select"
                value={defaultStatus}
                onChange={(e) => setDefaultStatus(e.target.value as WorkflowStatus)}
                className="min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
              >
                <option value="draft">Draft (recommended)</option>
                <option value="review">Needs review</option>
                <option value="published">Published live</option>
              </select>
              <select
                aria-label="Bulk assign department"
                value={bulkDeptId}
                onChange={(e) => setBulkDeptId(e.target.value)}
                className="min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
              >
                <option value="">Tag dept…</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.abbreviation} · {d.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={applyBulkDept}
                disabled={!bulkDeptId}
                className="btn-civic-secondary min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Apply dept
              </button>
              <button
                type="button"
                onClick={() => applyBulkDisposition('archive')}
                className="btn-civic-secondary min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Mark Archive
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-hairline text-muted-ink">
                  <th className="py-2 pr-2 font-medium w-8">
                    <span className="sr-only">Include</span>
                  </th>
                  <th className="py-2 px-2 font-medium">Action</th>
                  <th className="py-2 px-2 font-medium">Type</th>
                  <th className="py-2 px-2 font-medium">Title &amp; Warnings</th>
                  <th className="py-2 px-2 font-medium">Department</th>
                  <th className="py-2 px-2 font-medium">Legacy Path → Route</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {stagedRows.map((row) => (
                  <tr key={row.rowKey} className="align-top">
                    <td className="py-2.5 pr-2">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        aria-label={`Select ${row.title}`}
                        onChange={(e) => updateRow(row.rowKey, { selected: e.target.checked })}
                        className="w-4 h-4 mt-1 accent-[var(--accent-primary)]"
                      />
                    </td>
                    <td className="py-2.5 px-2">
                      <select
                        aria-label={`Disposition for ${row.title}`}
                        value={row.disposition}
                        onChange={(e) =>
                          updateRow(row.rowKey, {
                            disposition: e.target.value as RedirectDisposition,
                          })
                        }
                        className="min-h-[34px] px-2 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                      >
                        <option value="migrate">Migrate</option>
                        <option value="archive">Archive</option>
                        <option value="redirect">Redirect (301)</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-2">
                      <select
                        aria-label={`Content type for ${row.title}`}
                        value={row.contentType}
                        onChange={(e) =>
                          updateRow(row.rowKey, {
                            contentType: e.target.value as ImportContentType,
                          })
                        }
                        className="min-h-[34px] px-2 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                      >
                        <option value="service">Service</option>
                        <option value="news">News</option>
                        <option value="event">Event</option>
                        <option value="department">Department</option>
                        <option value="alert">Alert</option>
                        <option value="redirect">Redirect only</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-2 space-y-1 max-w-[260px]">
                      <input
                        type="text"
                        value={row.title}
                        aria-label="Row title"
                        onChange={(e) => updateRow(row.rowKey, { title: e.target.value })}
                        className="w-full min-h-[34px] px-2 rounded-md surface-canvas border border-hairline text-xs font-medium text-primary-ink"
                      />
                      {row.warnings.length > 0 && (
                        <p className="text-[11px] text-[var(--accent-gold)] leading-snug">
                          {row.warnings.join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 px-2">
                      <select
                        aria-label={`Department for ${row.title}`}
                        value={row.departmentId}
                        onChange={(e) => updateRow(row.rowKey, { departmentId: e.target.value })}
                        className="min-h-[34px] px-2 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.abbreviation}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-2 space-y-1">
                      <input
                        type="text"
                        value={row.legacyPath}
                        placeholder="/legacy/url"
                        aria-label="Legacy path"
                        onChange={(e) => updateRow(row.rowKey, { legacyPath: e.target.value })}
                        className="w-full min-h-[30px] px-2 rounded-md surface-canvas border border-hairline text-[11px] font-mono text-secondary-ink"
                      />
                      <input
                        type="text"
                        value={row.targetRoute}
                        placeholder="#services"
                        aria-label="Target route"
                        onChange={(e) => updateRow(row.rowKey, { targetRoute: e.target.value })}
                        className="w-full min-h-[30px] px-2 rounded-md surface-canvas border border-hairline text-[11px] font-mono text-primary-ink"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-hairline">
            <button
              type="button"
              onClick={() => {
                setStagedRows([]);
                setCommitReport(null);
              }}
              className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Clear staging
            </button>
            <button
              type="button"
              disabled={committing || selectedRows.length === 0}
              onClick={() => void handleCommitBatch()}
              className="btn-civic-primary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {committing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {committing
                  ? 'Importing batch…'
                  : `Commit ${selectedRows.length} staged row${selectedRows.length === 1 ? '' : 's'} to CMS`}
              </span>
            </button>
          </div>

          {commitReport && (
            <div className="surface-subtle border border-hairline rounded-lg p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 font-semibold text-primary-ink">
                <CheckCircle2 className="w-4 h-4 accent-text" aria-hidden="true" />
                <span>
                  Imported {commitReport.succeeded} CMS item(s) and saved{' '}
                  {commitReport.redirectsSaved} redirect rule(s).
                </span>
              </div>
              {commitReport.failed.length > 0 && (
                <ul className="list-disc pl-5 text-xs text-secondary-ink space-y-1">
                  {commitReport.failed.map((f, i) => (
                    <li key={i}>
                      <strong>{f.label}:</strong> {f.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      )}

      {/* Step 3: Persisted 301 Redirect Map Manager */}
      <section className="surface-card border border-hairline rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-hairline">
          <div>
            <h3 className="text-lg font-semibold text-primary-ink">
              Legacy 301 Redirect Map ({redirects.length})
            </h3>
            <p className="text-xs text-muted-ink mt-0.5">
              Shared database table protecting Google rankings and old Drupal bookmarks during cutover.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={redirects.length === 0}
              onClick={exportRedirectsCSV}
              className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              Export CSV
            </button>
            <button
              type="button"
              disabled={redirects.length === 0}
              onClick={exportRedirectsNginx}
              className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              Export Nginx 301 rules
            </button>
          </div>
        </div>

        {isAdmin && (
          <form onSubmit={handleAddManualRedirect} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div className="sm:col-span-4 space-y-1">
              <label htmlFor="new-legacy-path" className="block text-xs font-medium text-muted-ink">
                Legacy path
              </label>
              <input
                id="new-legacy-path"
                type="text"
                required
                value={newLegacyPath}
                onChange={(e) => setNewLegacyPath(e.target.value)}
                placeholder="/services/old-form-name"
                className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-xs font-mono text-primary-ink"
              />
            </div>
            <div className="sm:col-span-3 space-y-1">
              <label htmlFor="new-target-route" className="block text-xs font-medium text-muted-ink">
                Target route
              </label>
              <input
                id="new-target-route"
                type="text"
                required
                value={newTargetRoute}
                onChange={(e) => setNewTargetRoute(e.target.value)}
                placeholder="#services"
                className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-xs font-mono text-primary-ink"
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <label htmlFor="new-redir-dept" className="block text-xs font-medium text-muted-ink">
                Department
              </label>
              <select
                id="new-redir-dept"
                value={newDeptId}
                onChange={(e) => setNewDeptId(e.target.value)}
                className="w-full min-h-[40px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.abbreviation}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-1 space-y-1">
              <label htmlFor="new-redir-code" className="block text-xs font-medium text-muted-ink">
                Code
              </label>
              <select
                id="new-redir-code"
                value={newStatusCode}
                onChange={(e) => setNewStatusCode(Number(e.target.value) as 301 | 302 | 410)}
                className="w-full min-h-[40px] px-2 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
              >
                <option value={301}>301</option>
                <option value={302}>302</option>
                <option value={410}>410</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={savingRedirect}
                className="w-full btn-civic-primary min-h-[40px] px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add rule</span>
              </button>
            </div>
            <div className="sm:col-span-12">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Optional note (e.g., Retired FY21 flyer mapped to active services hub)"
                aria-label="Optional redirect note"
                className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs text-secondary-ink"
              />
            </div>
          </form>
        )}

        <div className="flex items-center justify-between gap-3">
          <input
            type="search"
            value={redirectFilter}
            onChange={(e) => setRedirectFilter(e.target.value)}
            placeholder="Filter redirects by path, route, or department..."
            aria-label="Filter saved redirects"
            className="w-full sm:w-80 min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
          />
          {redirectsLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-ink" aria-hidden="true" />}
        </div>

        {redirectsError && (
          <p className="text-xs text-[var(--accent-gold)]">{redirectsError}</p>
        )}

        {filteredRedirects.length === 0 ? (
          <p className="text-sm text-secondary-ink py-6 text-center">
            No redirect mappings saved yet. Stage a CSV/JSON import above or add a rule manually.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-hairline text-muted-ink">
                  <th className="py-2 pr-3 font-medium">Legacy path</th>
                  <th className="py-2 px-3 font-medium">Target route</th>
                  <th className="py-2 px-3 font-medium">Code</th>
                  <th className="py-2 px-3 font-medium">Dept</th>
                  <th className="py-2 px-3 font-medium">Updated</th>
                  {isAdmin && <th className="py-2 pl-3 font-medium text-right">Remove</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filteredRedirects.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-mono text-secondary-ink">{r.legacyPath}</td>
                    <td className="py-2.5 px-3 font-mono text-primary-ink">{r.targetRoute}</td>
                    <td className="py-2.5 px-3 font-semibold text-primary-ink tabular-nums">
                      {r.statusCode}
                    </td>
                    <td className="py-2.5 px-3 uppercase text-muted-ink">{r.departmentId}</td>
                    <td className="py-2.5 px-3 text-muted-ink whitespace-nowrap">{r.updatedAtLabel}</td>
                    {isAdmin && (
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          aria-label={`Remove redirect ${r.legacyPath}`}
                          onClick={() => {
                            void (async () => {
                              try {
                                await deleteRedirectFromFirestore(r.id, r.legacyPath, actor);
                                await loadRedirects();
                                onFlash(`Removed redirect ${r.legacyPath}`);
                              } catch (err) {
                                setRedirectsError(getReadableErrorMessage(err));
                              }
                            })();
                          }}
                          className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-md text-muted-ink hover:text-primary-ink cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
