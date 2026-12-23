# Security Specification — Montgomery County Standalone CMS

> **Storage moved to Postgres.** These invariants are now enforced by `server/schema.ts` (limits) and
> `server/dataApi.ts` (roles), and tested in `tests/dataApi.test.ts`. Paths below such as `/cms_news/{id}`
> refer to the table of the same name.

## 1. Core Data Invariants
1. **Unauthenticated public reads are strictly published-only**: Residents may read (`get` / `list`) documents in `/cms_alerts`, `/cms_news`, `/cms_events`, `/cms_services`, and `/cms_departments` **only** when `resource.data.status == 'published'`. Unpublished drafts, review items, and archived items are never readable by the public.
2. **Email verification gate for all privileged operations**: Every write and every staff read requires `request.auth != null && request.auth.token.email_verified == true`.
3. **No self-assigned roles or privilege escalation**: Users may submit a `status: 'pending'` document to `/staff_requests/{uid}` for their own UID only. Only an Admin (`isAdmin()`, bootstrapped to verified `shannon@govorentoe.com` or existing `/admins/{uid}`) can create or modify `/staff_users/{uid}` or `/admins/{uid}`.
4. **PII isolation**: Staff email addresses in `/staff_users/{uid}` and `/staff_requests/{uid}` are readable only by the document owner (`request.auth.uid == uid`) or an Admin (`isAdmin()`). Blanket `isSignedIn()` reads and non-admin `list` queries on staff collections are forbidden.
5. **Department-scoped RBAC**: Active `'editor'` staff can create and edit content only for their assigned `departmentId` (or `'ALL'` for Central Communications). Active `'reviewer'` staff can change workflow status only (`status`, `updatedBy`, `updatedByName`, `updatedAt`). Only Admins can delete content or publish global site alerts.
6. **Immutable audit log**: Every document in `/cms_revisions/{revisionId}` must be created with `editorUid == request.auth.uid` and `createdAt == request.time`, and updates/deletes are permanently denied.
7. **Strict schema & size enforcement**: Every `create` verifies required (`hasAll`) and allowed (`hasOnly`) keys, validates types and length limits on all strings and lists (including `YYYY-MM-DD` lifecycle dates `reviewDueDate` / `expiresAt`), validates document IDs via `^[a-zA-Z0-9_\-]+$`, enforces immutable `authorId`/`createdAt`, and requires `request.time` for server timestamps.
8. **Archive terminal protection**: Content marked `status == 'archived'` cannot be updated by non-admins; only an Admin can reopen or adjust archived records.
9. **Documents & Media Library**: `/cms_documents/{docId}` enforces published-only public reads (`status == 'published'`), HTTPS-only `fileUrl` (no raw binary blobs), required WCAG `altText`, and department-scoped Editor/Reviewer permissions.
10. **Active Redirect Lookup (Zero PII)**: `/cms_redirects/{redirectId}` allows public reads strictly when `statusCode in [301, 302] && disposition != 'archive'` so legacy Drupal paths resolve seamlessly; 410/archive triage notes remain staff-only, and writes remain Admin-only.
11. **Hub & Department Hero Photography**: `/cms_hub_media/{hubId}` and optional `heroImageKey`/`heroImageUrl`/`heroImageAlt` fields on `/cms_departments/{deptId}` store only curated County Photo Library keys or verified `https://` URLs (never base64 binary blobs), enforce mandatory WCAG `imageAlt` descriptions, restrict public reads to `status == 'published'`, and scope edits to Admins or department-assigned Editors.
12. **Resident feedback**: `/page_feedback` is the only collection the public can add to, through `POST /api/data/feedback`. That route accepts a fixed set of fields, always sets `status: 'new'`, and is limited per visitor and per hour. Only Admins can list notes, change their status, staff note and handler name, or delete them, because notes can include contact details. The resident's words cannot be edited. Visitor addresses are used for the limit in memory and never stored. Email alerts say only that notes arrived; they never include a resident's words, page or contact details.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Draft Read**: Anonymous client queries `cms_news` without `where('status', '==', 'published')`.
2. **Email Spoofing Attack**: Token with `email: 'shannon@govorentoe.com'` and `email_verified: false` tries to create `/admins/{uid}`.
3. **Self-Assigned Role Escalation**: Verified non-admin tries to write `/staff_users/{ownUid}` with `{ role: 'admin', active: true }`.
4. **PII Enumeration**: Verified non-admin tries `list` on `/staff_users` or `get` on another user's `/staff_users/{otherUid}`.
5. **Shadow Field Injection (Create)**: Editor creates `/cms_news/news-1` with an extra ghost field `{ isApprovedByCouncil: true }`.
6. **Shadow Field Injection (Update)**: Editor updates `/cms_news/news-1` attempting to mutate `authorId` or `createdAt`.
7. **Client Timestamp Forgery**: Editor creates `/cms_alerts/alert-1` with a past timestamp instead of `request.time`.
8. **Cross-Department Write**: Active editor scoped to `departmentId: 'dot'` tries to update a `cms_services` record owned by `departmentId: 'dhhs'`.
9. **ID Poisoning Attack**: Editor tries to create `/cms_events/` with a 180-character ID or spaces/slashes.
10. **Value Poisoning (Oversized String)**: Editor updates `/cms_news/news-1` with a 5,000-character `title`.
11. **Audit Log Tampering**: Active editor or admin tries to `update` or `delete` `/cms_revisions/rev-1`.
12. **Terminal State Bypass**: Non-admin editor tries to edit an already `archived` `/cms_news/news-old` record back to `published`.
