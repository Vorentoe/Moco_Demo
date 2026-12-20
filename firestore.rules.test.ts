/**
 * Firestore Security Rules Test Specification (Dirty Dozen)
 * Run against Firebase Emulator Suite with @firebase/rules-unit-testing when configured locally.
 *
 * All 12 scenarios below MUST reject with PERMISSION_DENIED under firestore.rules.
 */

export interface DirtyDozenScenario {
  id: number;
  name: string;
  actor: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_SCENARIOS: DirtyDozenScenario[] = [
  {
    id: 1,
    name: 'Unauthenticated Draft Read',
    actor: 'unauthenticated',
    operation: 'list',
    path: '/cms_news (no status == published filter)',
    expected: 'PERMISSION_DENIED',
    enforcedBy: "allow list: if resource.data.status == 'published' || isStaffOrAdmin()",
  },
  {
    id: 2,
    name: 'Email Spoofing Attack',
    actor: 'email=shannon@govorentoe.com, email_verified=false',
    operation: 'create',
    path: '/admins/spoof-uid',
    payload: { uid: 'spoof-uid', email: 'shannon@govorentoe.com' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isVerified() requires request.auth.token.email_verified == true',
  },
  {
    id: 3,
    name: 'Self-Assigned Role Escalation',
    actor: 'verified non-admin uid=user-1',
    operation: 'create',
    path: '/staff_users/user-1',
    payload: { uid: 'user-1', role: 'admin', departmentId: 'ALL', active: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow create on /staff_users requires isAdmin()',
  },
  {
    id: 4,
    name: 'PII Enumeration',
    actor: 'verified editor uid=editor-1',
    operation: 'list',
    path: '/staff_users',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow list on /staff_users requires isAdmin()',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Create',
    actor: 'verified admin',
    operation: 'create',
    path: '/cms_news/news-shadow',
    payload: { title: 'Test', isApprovedByCouncil: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidNews enforces data.keys().hasOnly([...])',
  },
  {
    id: 6,
    name: 'Immutable authorId Tampering on Update',
    actor: 'verified editor',
    operation: 'update',
    path: '/cms_news/news-1',
    payload: { authorId: 'other-user-uid' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().authorId == existing().authorId && affectedKeys().hasOnly([...])',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery',
    actor: 'verified admin',
    operation: 'create',
    path: '/cms_alerts/alert-forged',
    payload: { createdAt: '2020-01-01T00:00:00Z', updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 8,
    name: 'Cross-Department Write',
    actor: 'verified editor departmentId=dot',
    operation: 'update',
    path: '/cms_services/dhhs-service-1',
    payload: { departmentId: 'dhhs', title: 'Unauthorized edit' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isEditorForDept(existing().departmentId)',
  },
  {
    id: 9,
    name: 'ID Poisoning Attack',
    actor: 'verified admin',
    operation: 'create',
    path: `/cms_events/${'a'.repeat(180)}`,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(eventId) enforces size <= 128 and ^[a-zA-Z0-9_\\-]+$',
  },
  {
    id: 10,
    name: 'Value Poisoning Oversized Title',
    actor: 'verified editor',
    operation: 'update',
    path: '/cms_news/news-1',
    payload: { title: 'x'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidNews enforces data.title.size() <= 220 on both create and update',
  },
  {
    id: 11,
    name: 'Audit Log Tampering',
    actor: 'verified admin',
    operation: 'delete',
    path: '/cms_revisions/rev-1',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow update, delete: if false on /cms_revisions',
  },
  {
    id: 12,
    name: 'Terminal Archive State Bypass',
    actor: 'verified editor',
    operation: 'update',
    path: '/cms_news/news-archived',
    payload: { status: 'published' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "existing().status != 'archived' for non-admin updates",
  },
];
