import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';
import type { Queryable } from './db.ts';

const BOOTSTRAP_ADMIN_EMAIL = 'shannon@govorentoe.com';
const FIREBASE_KEYS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

export interface Identity {
  uid: string;
  email: string;
  emailVerified: boolean;
}

export type TokenVerifier = (token: string) => Promise<Identity>;

/** Checks Firebase sign-in tokens against Google's public keys; no service account needed. */
export function createFirebaseVerifier(
  projectId: string,
  keys: JWTVerifyGetKey = createRemoteJWKSet(new URL(FIREBASE_KEYS_URL)),
): TokenVerifier {
  return async (token) => {
    const { payload } = await jwtVerify(token, keys, {
      algorithms: ['RS256'],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
      requiredClaims: ['exp', 'iat', 'sub'],
    });
    if (!payload.sub) throw new Error('Token has no subject');
    return {
      uid: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : '',
      emailVerified: payload.email_verified === true,
    };
  };
}

export interface Access {
  identity: Identity | null;
  verified: boolean;
  isAdmin: boolean;
  /** Set only while the staff record is active. */
  staff: { role: string; departmentId: string } | null;
}

export const ANONYMOUS: Access = { identity: null, verified: false, isAdmin: false, staff: null };

export async function loadAccess(db: Queryable, identity: Identity): Promise<Access> {
  if (!identity.emailVerified) return { ...ANONYMOUS, identity };
  // The staff record has the final say: suspending or demoting someone ends their
  // admin rights even though their "admins" row is still there.
  const admin = await db.query(
    `SELECT 1 FROM "admins" a LEFT JOIN "staff_users" s ON s."id" = a."id"
     WHERE a."id" = $1 AND (s."id" IS NULL OR (s."active" AND s."role" = 'admin'))`,
    [identity.uid],
  );
  const staff = await db.query(
    'SELECT "role", "department_id" FROM "staff_users" WHERE "id" = $1 AND "active"',
    [identity.uid],
  );
  const row = staff.rows[0];
  return {
    identity,
    verified: true,
    isAdmin: identity.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL || admin.rows.length > 0,
    staff: row ? { role: row.role, departmentId: row.department_id } : null,
  };
}

export const isStaffOrAdmin = (a: Access) => a.isAdmin || a.staff !== null;

function hasDeptRole(a: Access, departmentId: unknown, roles: string[]): boolean {
  if (a.isAdmin) return true;
  return (
    a.staff !== null &&
    roles.includes(a.staff.role) &&
    (a.staff.departmentId === 'ALL' || a.staff.departmentId === departmentId)
  );
}

export const isEditorFor = (a: Access, dept: unknown) => hasDeptRole(a, dept, ['admin', 'editor']);
export const isReviewerFor = (a: Access, dept: unknown) =>
  hasDeptRole(a, dept, ['admin', 'editor', 'reviewer']);
