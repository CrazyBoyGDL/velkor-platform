import { NextResponse } from 'next/server'
import { verifyFormToken, type FormAction } from '@/lib/formToken'
import { logAuditEvent } from '@/lib/security'
import { sanitizePlainText } from '@/lib/sanitize'

export const FORM_TOKEN_EXPIRED = 'form-token-expired'

/**
 * Validates the signed form token (`_ft`). Returns a response to send when the
 * submission must stop, or the nonce to release if delivery later fails.
 * Bot-like failures get a silent 200 so automated senders learn nothing.
 */
export function guardFormToken(
  body: Record<string, unknown>,
  action: FormAction,
  ip: string,
  silentBody: Record<string, unknown>,
): { response: NextResponse; nonce?: undefined } | { response?: undefined; nonce: string } {
  const check = verifyFormToken(body._ft, action)
  if (check.ok) return { nonce: check.nonce }

  logAuditEvent({
    type: 'form-token-failed',
    ip,
    email: sanitizePlainText(body.email, 200),
    reason: `${action}:${check.reason}${check.ageMs !== undefined ? `:${Math.round(check.ageMs)}ms` : ''}`,
    timestamp: new Date().toISOString(),
  })

  if (check.reason === 'expired') {
    return {
      response: NextResponse.json(
        { ok: false, code: FORM_TOKEN_EXPIRED, error: 'El formulario estuvo abierto demasiado tiempo. Espera unos segundos y envíalo de nuevo.' },
        { status: 409 },
      ),
    }
  }

  return { response: NextResponse.json(silentBody, { status: 200 }) }
}
