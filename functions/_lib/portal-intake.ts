/**
 * A copy of each accepted enquiry goes to the school's portal, where it appears in the admissions
 * list. Server to server, after the staff email, never in the visitor's way. Does nothing until
 * PORTAL_INTAKE_URL and PORTAL_INTAKE_SECRET are set. No onRequest export: not a page route.
 */
const SITE = 'la';

export interface IntakeEnv {
  /** The portal's intake address, e.g. https://.../api/intake/leads */
  PORTAL_INTAKE_URL?: string;
  /** Shared with the portal, at least 32 characters. Never in the repository. */
  PORTAL_INTAKE_SECRET?: string;
}

export interface IntakeBody {
  enquiryId: string;
  site: typeof SITE;
  [field: string]: unknown;
}

const clip = (value: string | undefined, max: number): string | undefined => (value ? value.slice(0, max) : undefined);

const base64url = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** A 60-second HS256 pass for one enquiry, checked by the portal (backend/src/utils/leadIntake.ts there) */
export async function signIntakePass(secret: string, enquiryId: string, nowSeconds: number): Promise<string> {
  const encode = (part: unknown) => base64url(new TextEncoder().encode(JSON.stringify(part)));
  const unsigned = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ iss: `web-${SITE}`, aud: 'lead-intake', jti: enquiryId, iat: nowSeconds, exp: nowSeconds + 60 })}`;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(unsigned));
  return `${unsigned}.${base64url(new Uint8Array(signature))}`;
}

/** Off until both settings exist */
export function intakeSettings(env: IntakeEnv): { url: string; secret: string } | null {
  const url = env.PORTAL_INTAKE_URL?.trim() ?? '';
  const secret = env.PORTAL_INTAKE_SECRET?.trim() ?? '';
  return url.startsWith('https://') && secret.length >= 32 ? { url, secret } : null;
}

/**
 * Sends one enquiry to the portal, with one more try if the portal is slow or down. It never
 * throws. The answer says what happened, so the caller can tell the office when a copy is
 * missing: 'off' (the two settings are not there), 'accepted' (the portal has it), 'failed' (it
 * does not). The log line holds the reference only (no personal data).
 */
export async function sendToPortal(env: IntakeEnv, body: IntakeBody, timeoutMs = 4000): Promise<'off' | 'accepted' | 'failed'> {
  const settings = intakeSettings(env);
  if (!settings) return 'off';
  let failure = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const pass = await signIntakePass(settings.secret, body.enquiryId, Math.floor(Date.now() / 1000));
      const response = await fetch(settings.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-intake-pass': pass },
        body: JSON.stringify(body),
        // A redirect would take the family's details somewhere else
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.ok) return 'accepted';
      failure = `status ${response.status}`;
      // Refused (bad secret, bad data, too many): asking again would get the same answer
      if (response.status < 500) break;
    } catch (error) {
      failure = String((error as Error)?.name ?? 'error');
    }
  }
  console.error('portal intake failed', body.enquiryId, failure);
  return 'failed';
}

// The same alphabet as marlbridge.com's references: no 0/O/1/I
const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export function newEnquiryId(now = new Date()): string {
  const tail = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => ID_ALPHABET[b % ID_ALPHABET.length]).join('');
  return `LA-${now.toISOString().slice(2, 10).replace(/-/g, '')}-${tail}`;
}

/** A reference in the shape above. The form makes one per page load and sends it with every try. */
export const isEnquiryId = (value: string): boolean => /^LA-\d{6}-[2-9A-HJ-NP-Z]{6}$/.test(value);

export interface LaEnquiry {
  name: string; phone: string; email: string; klass: string; details: string; source: string; enquirer?: 'parent' | 'student';
  /** Where the enquiry came from: the form's page, then the first arrival's referrer, campaign tags and landing page */
  page?: string; referrer?: string; campaign?: string; landing?: string;
  /** The page they were reading before the form (its heading and path) */
  reading?: string;
}

/** The form's fields as the portal's intake expects them */
export function laIntakeBody(form: LaEnquiry, enquiryId: string, emailFailed: boolean, now = new Date()): IntakeBody {
  return {
    enquiryId,
    site: SITE,
    kind: 'trial',
    submittedAt: now.toISOString(),
    name: clip(form.name, 200),
    phone: clip(form.phone, 40),
    phoneCodeMissing: !/^\s*(\+|00)/.test(form.phone),
    email: clip(form.email, 255),
    level: clip(form.klass, 200),
    message: clip(form.details, 5000),
    // Who filled in the form; the portal shows it with the enquiry (older portals ignore it)
    enquirer: form.enquirer,
    emailFailed: emailFailed || undefined,
    source: {
      // `source` is a hidden field a visitor could change: keep it to the portal's characters
      page: form.source.toLowerCase().replace(/[^a-z0-9/_-]/g, '').slice(0, 40) || 'website',
      // What they were reading: the portal already shows `course` beside the page
      course: clip(form.reading, 200),
      // Where the enquiry came from. A portal that does not know these fields yet ignores them.
      path: clip(form.page, 300),
      referrer: clip(form.referrer, 300),
      campaign: clip(form.campaign, 300),
      landing: clip(form.landing, 300),
    },
  };
}
