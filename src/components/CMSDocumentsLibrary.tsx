import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  isExpiredItem,
  isReviewOverdueItem,
  type CMSDepartment,
  type CMSDocument,
  type CMSDocumentType,
  type WorkflowStatus,
} from '../types/cms';
import {
  deleteDocumentFromFirestore,
  saveDocumentToFirestore,
  type EditorActor,
} from '../services/cmsFirestore';
import { getReadableErrorMessage } from '../lib/firebase';

interface CMSDocumentsLibraryProps {
  documents: CMSDocument[];
  departments: CMSDepartment[];
  persistedDocIds: Set<string>;
  actor: EditorActor;
  isAdmin: boolean;
  canEditDept: (deptId: string) => boolean;
  onRefresh: () => Promise<void>;
  onFlash: (msg: string) => void;
  onError: (msg: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CMSDocumentsLibrary({
  documents,
  departments,
  persistedDocIds,
  actor,
  isAdmin,
  canEditDept,
  onRefresh,
  onFlash,
  onError,
}: CMSDocumentsLibraryProps) {
  const [editing, setEditing] = useState<CMSDocument | null>(null);
  const [busy, setBusy] = useState(false);
  const [filterType, setFilterType] = useState<CMSDocumentType | 'all'>('all');

  const startNew = () => {
    const defaultDept = departments[0] || { id: 'pio', name: 'Public Information Office' };
    setEditing({
      id: `doc-${Date.now()}`,
      title: '',
      docType: 'pdf',
      departmentId: defaultDept.id,
      departmentName: defaultDept.name,
      summary: '',
      extractedText: '',
      fileUrl: '',
      fileName: '',
      fileSizeLabel: '',
      altText: '',
      wcagVerified: false,
      meta: {
        status: 'draft',
        updatedAt: 'Unsaved',
        updatedBy: actor.displayName,
        reviewDueDate: '',
        expiresAt: '',
      },
    });
  };

  const handleInspectFile = (file: File | null) => {
    if (!file || !editing) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const guessedType: CMSDocumentType =
      ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'webp'
        ? 'media'
        : ext === 'pdf'
          ? 'pdf'
          : editing.docType;

    const sizeLabel = `${formatFileSize(file.size)} · ${ext.toUpperCase() || 'FILE'}`;

    const basePatch: Partial<CMSDocument> = {
      fileName: file.name.slice(0, 160),
      fileSizeLabel: sizeLabel.slice(0, 40),
      docType: guessedType,
      title: editing.title || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
    };

    if (ext === 'txt' || ext === 'md' || ext === 'html' || ext === 'csv') {
      const reader = new FileReader();
      reader.onload = () => {
        const raw = typeof reader.result === 'string' ? reader.result : '';
        const cleanText = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 3800);
        setEditing((prev) =>
          prev ? { ...prev, ...basePatch, extractedText: cleanText || prev.extractedText } : prev,
        );
      };
      reader.readAsText(file);
    } else {
      setEditing((prev) => (prev ? { ...prev, ...basePatch } : prev));
    }
  };

  const handleSave = async (status: WorkflowStatus) => {
    if (!editing) return;
    if (!editing.title.trim()) {
      onError('Document title is required.');
      return;
    }
    if (!editing.altText.trim()) {
      onError('WCAG accessibility description (alt text) is required before saving.');
      return;
    }
    setBusy(true);
    try {
      await saveDocumentToFirestore(editing, status, actor, persistedDocIds.has(editing.id));
      await onRefresh();
      setEditing(null);
      onFlash(`Saved "${editing.title}" (${status}) to Documents & Media Library.`);
    } catch (err) {
      onError(getReadableErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const filtered = documents.filter((d) => filterType === 'all' || d.docType === filterType);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary-ink">
            Documents, PDFs &amp; Accessible Media Library
          </h2>
          <p className="text-sm text-secondary-ink mt-1">
            Published PDFs, forms, and policies are automatically indexed in{' '}
            <strong>Full Search</strong> and retrieved by <strong>Ask Guide</strong>. Every asset requires a WCAG accessibility description.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add document or PDF</span>
        </button>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `All (${documents.length})` },
            { id: 'pdf', label: 'PDF Guides' },
            { id: 'form', label: 'Forms' },
            { id: 'policy', label: 'Policies' },
            { id: 'media', label: 'Accessible Media' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilterType(item.id)}
            className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
              filterType === item.id
                ? 'btn-civic-primary border-transparent'
                : 'surface-card border-hairline text-secondary-ink hover:text-primary-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {editing && (
        <div className="surface-card border border-hairline rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="text-lg font-semibold text-primary-ink">
              {persistedDocIds.has(editing.id) ? 'Edit Document / Media Record' : 'New Document / PDF Record'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-semibold text-muted-ink hover:text-primary-ink cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="doc-title" className="block text-xs font-semibold text-primary-ink">
                Document title
              </label>
              <input
                id="doc-title"
                type="text"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g., FY27 Property Tax Credit Application (PDF)"
                className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="doc-type" className="block text-xs font-semibold text-primary-ink">
                  Asset type
                </label>
                <select
                  id="doc-type"
                  value={editing.docType}
                  onChange={(e) =>
                    setEditing({ ...editing, docType: e.target.value as CMSDocumentType })
                  }
                  className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                >
                  <option value="pdf">PDF Guide</option>
                  <option value="form">Form</option>
                  <option value="policy">Policy</option>
                  <option value="media">Accessible Media</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="doc-dept" className="block text-xs font-semibold text-primary-ink">
                  Owning department
                </label>
                <select
                  id="doc-dept"
                  value={editing.departmentId}
                  onChange={(e) => {
                    const dept = departments.find((d) => d.id === e.target.value);
                    setEditing({
                      ...editing,
                      departmentId: e.target.value,
                      departmentName: dept?.name || editing.departmentName,
                    });
                  }}
                  className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.abbreviation} · {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="doc-url" className="block text-xs font-semibold text-primary-ink">
                Hosted HTTPS file URL (Cloud Storage / CDN / county PDF)
              </label>
              <input
                id="doc-url"
                type="url"
                value={editing.fileUrl || ''}
                onChange={(e) => setEditing({ ...editing, fileUrl: e.target.value })}
                placeholder="https://www.montgomerycountymd.gov/..."
                className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-primary-ink">
                Inspect local PDF / text file (extracts filename, size &amp; searchable text)
              </span>
              <label className="surface-subtle border border-dashed border-[var(--border-strong)] rounded-lg px-3 min-h-[42px] flex items-center justify-between gap-2 cursor-pointer text-xs text-primary-ink">
                <span className="inline-flex items-center gap-2 truncate">
                  <Upload className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {editing.fileName
                      ? `${editing.fileName} (${editing.fileSizeLabel || 'selected'})`
                      : 'Choose .pdf, .txt, .md, .html, or image…'}
                  </span>
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.html,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => handleInspectFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="doc-summary" className="block text-xs font-semibold text-primary-ink">
              Plain-language resident summary
            </label>
            <textarea
              id="doc-summary"
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              placeholder="Short 1–2 sentence explanation shown in Search results."
              className="w-full p-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="doc-extracted" className="block text-xs font-semibold text-primary-ink">
              Searchable PDF text / accessible transcript (indexed by Full Search &amp; Ask Guide RAG)
            </label>
            <textarea
              id="doc-extracted"
              rows={4}
              maxLength={4000}
              value={editing.extractedText}
              onChange={(e) => setEditing({ ...editing, extractedText: e.target.value })}
              placeholder="Paste key eligibility rules, deadlines, fees, or plain-text content from the PDF so screen readers and Ask Guide can cite it accurately."
              className="w-full p-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
            />
          </div>

          {/* WCAG Compliance + Lifecycle Dates */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-hairline">
            <div className="md:col-span-6 space-y-1.5">
              <label htmlFor="doc-alt" className="block text-xs font-semibold text-primary-ink">
                WCAG accessibility description / alt text (required)
              </label>
              <input
                id="doc-alt"
                type="text"
                required
                value={editing.altText}
                onChange={(e) => setEditing({ ...editing, altText: e.target.value })}
                placeholder="Describe what this PDF/image shows for screen reader users"
                className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              />
              <label className="inline-flex items-center gap-2 text-xs text-secondary-ink pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.wcagVerified}
                  onChange={(e) => setEditing({ ...editing, wcagVerified: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent-primary)]"
                />
                <span>Verified tagged PDF / WCAG 2.2 AA accessible</span>
              </label>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="doc-review-due" className="block text-xs font-semibold text-primary-ink">
                Next review date
              </label>
              <input
                id="doc-review-due"
                type="date"
                value={editing.meta?.reviewDueDate || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    meta: {
                      status: editing.meta?.status || 'draft',
                      updatedAt: editing.meta?.updatedAt || 'Unsaved',
                      updatedBy: editing.meta?.updatedBy || actor.displayName,
                      ...editing.meta,
                      reviewDueDate: e.target.value,
                    },
                  })
                }
                className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label htmlFor="doc-expires" className="block text-xs font-semibold text-primary-ink">
                Auto-expire date
              </label>
              <input
                id="doc-expires"
                type="date"
                value={editing.meta?.expiresAt || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    meta: {
                      status: editing.meta?.status || 'draft',
                      updatedAt: editing.meta?.updatedAt || 'Unsaved',
                      updatedBy: editing.meta?.updatedBy || actor.displayName,
                      ...editing.meta,
                      expiresAt: e.target.value,
                    },
                  })
                }
                className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-hairline">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSave('published')}
              className="btn-civic-primary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Publish to Search & Ask Guide'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSave('draft')}
              className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              Save draft
            </button>
          </div>
        </div>
      )}

      {/* Documents List */}
      <div className="divide-y divide-[var(--border-hairline)] surface-card border border-hairline rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-secondary-ink">
            No county documents in this category yet.
          </p>
        ) : (
          filtered.map((docItem) => {
            const expired = isExpiredItem(docItem);
            const overdue = isReviewOverdueItem(docItem);
            const editable = canEditDept(docItem.departmentId);
            return (
              <div
                key={docItem.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-ink">
                    <span className="inline-flex items-center gap-1 font-semibold text-primary-ink uppercase">
                      <FileText className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                      {docItem.docType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{docItem.departmentName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{docItem.meta?.status || 'published'}</span>
                    {docItem.wcagVerified ? (
                      <span className="inline-flex items-center gap-1 text-primary-ink font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                        WCAG verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[var(--accent-gold)] font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        Needs WCAG check
                      </span>
                    )}
                    {expired && (
                      <span className="font-semibold text-[var(--accent-gold)]">· Expired</span>
                    )}
                    {!expired && overdue && (
                      <span className="font-semibold text-[var(--accent-gold)]">
                        · Review due {docItem.meta?.reviewDueDate}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-primary-ink">
                    {docItem.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-secondary-ink line-clamp-2">
                    {docItem.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {docItem.fileUrl && (
                    <a
                      href={docItem.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-civic-secondary min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {editable && (
                    <button
                      type="button"
                      onClick={() => setEditing(docItem)}
                      className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                  )}
                  {isAdmin && persistedDocIds.has(docItem.id) && (
                    <button
                      type="button"
                      aria-label={`Delete ${docItem.title}`}
                      onClick={() => {
                        void (async () => {
                          try {
                            await deleteDocumentFromFirestore(docItem.id, docItem.title, actor);
                            await onRefresh();
                            onFlash(`Deleted "${docItem.title}".`);
                          } catch (err) {
                            onError(getReadableErrorMessage(err));
                          }
                        })();
                      }}
                      className="min-w-[38px] min-h-[38px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
