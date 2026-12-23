import { auth } from './firebase';

export type DataRecord = Record<string, unknown> & { id: string };

export type DataWrite =
  | { op: 'create' | 'update'; collection: string; id: string; data: Record<string, unknown> }
  | { op: 'delete'; collection: string; id: string };

async function request<T>(path: string, init: RequestInit = {}, signedIn = true): Promise<T> {
  const headers: Record<string, string> = {};
  if (init.body) headers['Content-Type'] = 'application/json';
  if (signedIn) {
    const token = await auth.currentUser?.getIdToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`/api/data${path}`, { ...init, headers });
  const body = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !body) {
    throw new Error(body?.error || 'The content database is unavailable right now.');
  }
  return body;
}

/** Published records only, unless `all` is set by a signed-in staff member. */
export async function listRecords(
  collection: string,
  options: { all: boolean; limit: number },
): Promise<DataRecord[]> {
  return (await listContent(collection, options)).records;
}

/** Like listRecords, plus the ids of archived records the public response leaves out. */
export async function listContent(
  collection: string,
  options: { all: boolean; limit: number },
): Promise<{ records: DataRecord[]; archivedIds: string[] }> {
  const query = `?limit=${options.limit}${options.all ? '&all=1' : ''}`;
  const { records, archivedIds = [] } = await request<{
    records: DataRecord[];
    archivedIds?: string[]; // missing from servers older than this field
  }>(`/${collection}${query}`, {}, options.all);
  return { records, archivedIds };
}

/** Applies every write or none of them. The server stamps authors and timestamps. */
export async function commitWrites(writes: DataWrite[]): Promise<void> {
  await request('/commit', { method: 'POST', body: JSON.stringify({ writes }) });
}

/** Creates the record, or updates it when it is already stored. */
export async function saveRecord(
  collection: string,
  id: string,
  fields: Record<string, unknown>,
  existsInDb: boolean,
  createOnlyFields: Record<string, unknown> = {},
): Promise<void> {
  await commitWrites([
    existsInDb
      ? { op: 'update', collection, id, data: fields }
      : { op: 'create', collection, id, data: { ...createOnlyFields, ...fields } },
  ]);
}

export async function deleteRecord(collection: string, id: string): Promise<void> {
  await commitWrites([{ op: 'delete', collection, id }]);
}

/** Sends a resident's note about a page. No sign-in is needed. */
export async function sendFeedback(note: {
  pageKey: string;
  pageLabel: string;
  language: string;
  message: string;
  contact: string;
}): Promise<void> {
  await request('/feedback', { method: 'POST', body: JSON.stringify(note) }, false);
}

export async function loadMyAccess(): Promise<{
  isAdmin: boolean;
  profile: Record<string, unknown> | null;
  /** Admins only: whether new feedback is emailed to staff. */
  feedbackAlerts?: boolean;
}> {
  return request('/me');
}
