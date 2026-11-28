import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

// ─── Signed form tokens ──────────────────────────────────────────────────────
// Issued by GET /api/form-token when a visitor starts filling a public form and
// required by the matching POST. A script that posts directly to the endpoint
// has no token; one that fetches it must still wait MIN_AGE_MS, and each token
// is single-use per instance. Works even when Turnstile is not configured.

export type FormAction = 'contact' | 'resource' | 'assessment'

const VERSION = 'v1'
const MIN_AGE_MS: Record<FormAction, number> = {
  contact: 4_000,
  resource: 3_000,
  assessment: 8_000,
}
const MAX_AGE_MS = 6 * 60 * 60_000

function resolveSecret(): Buffer {
  const explicit = process.env.FORM_SIGNING_SECRET
  if (explicit) return createHash('sha256').update(`form-token:${explicit}`).digest()

  // Derive from an existing server-only secret so production keeps working
  // without a new variable; all instances share it.
  const derived =
    process.env.TURNSTILE_SECRET_KEY ||
    process.env.ASSESSMENT_WEBHOOK_SECRET ||
    process.env.RESEND_API_KEY ||
    process.env.STRAPI_API_TOKEN ||
    process.env.LOG_HASH_SALT
  if (derived) return createHash('sha256').update(`form-token:derived:${derived}`).digest()

  // Last resort: one random key per process, shared by every route bundle that
  // includes this module. Tokens fail across replicas or restarts.
  const store = globalThis as typeof globalThis & { __velkorFormTokenKey?: Buffer }
  store.__velkorFormTokenKey ??= randomBytes(32)
  return store.__velkorFormTokenKey
}

const SECRET = resolveSecret()

function sign(payload: string): string {
  return createHmac('sha256', SECRET).update(payload).digest('base64url')
}

export function issueFormToken(action: FormAction, now = Date.now()): string {
  const nonce = randomBytes(12).toString('base64url')
  const payload = `${VERSION}.${action}.${now}.${nonce}`
  return `${payload}.${sign(payload)}`
}

const usedNonces = new Map<string, number>()

function rememberNonce(nonce: string, now: number) {
  if (usedNonces.size > 20_000) {
    for (const [key, expiresAt] of usedNonces) {
      if (expiresAt <= now) usedNonces.delete(key)
    }
  }
  usedNonces.set(nonce, now + MAX_AGE_MS)
}

export type FormTokenCheck =
  | { ok: true; ageMs: number; nonce: string }
  | { ok: false; reason: 'missing' | 'malformed' | 'bad-signature' | 'wrong-action' | 'too-fast' | 'expired' | 'reused'; ageMs?: number }

export function verifyFormToken(token: unknown, action: FormAction, now = Date.now()): FormTokenCheck {
  if (typeof token !== 'string' || !token) return { ok: false, reason: 'missing' }
  if (token.length > 200) return { ok: false, reason: 'malformed' }

  const parts = token.split('.')
  if (parts.length !== 5 || parts[0] !== VERSION) return { ok: false, reason: 'malformed' }

  const [version, tokenAction, issuedRaw, nonce, signature] = parts
  const expected = Buffer.from(sign(`${version}.${tokenAction}.${issuedRaw}.${nonce}`))
  const received = Buffer.from(signature)
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return { ok: false, reason: 'bad-signature' }
  }

  if (tokenAction !== action) return { ok: false, reason: 'wrong-action' }

  const issuedAt = Number(issuedRaw)
  if (!Number.isFinite(issuedAt)) return { ok: false, reason: 'malformed' }

  const ageMs = now - issuedAt
  if (ageMs < MIN_AGE_MS[action]) return { ok: false, reason: 'too-fast', ageMs }
  if (ageMs > MAX_AGE_MS) return { ok: false, reason: 'expired', ageMs }

  const seenUntil = usedNonces.get(nonce)
  if (seenUntil && seenUntil > now) return { ok: false, reason: 'reused', ageMs }

  // Consume immediately so concurrent replays of the same token fail.
  rememberNonce(nonce, now)
  return { ok: true, ageMs, nonce }
}

/** Release a consumed token when delivery failed, so the visitor can retry. */
export function releaseFormToken(nonce: string) {
  usedNonces.delete(nonce)
}

export function isFormAction(value: unknown): value is FormAction {
  return value === 'contact' || value === 'resource' || value === 'assessment'
}
