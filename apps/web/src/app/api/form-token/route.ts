import { NextRequest, NextResponse } from 'next/server'
import { issueFormToken, isFormAction } from '@/lib/formToken'
import { getRequestIp, logAuditEvent, validateTrustedFormRequest } from '@/lib/security'
import { createMemoryRateLimiter } from '@/lib/rateLimit'

export const dynamic = 'force-dynamic'

const checkRateLimit = createMemoryRateLimiter({ windowMs: 10 * 60_000, max: 20 })

// GET /api/form-token?action=contact — short-lived signed token for public forms.
export async function GET(req: NextRequest) {
  const ip = getRequestIp(req)
  const noStore = { 'Cache-Control': 'no-store, max-age=0', 'Vary': 'Origin, Sec-Fetch-Site, Sec-Fetch-Mode' }

  const trusted = validateTrustedFormRequest(req)
  if (!trusted.ok) {
    logAuditEvent({ type: 'rejection', ip, reason: `form-token:${trusted.reason}`, timestamp: new Date().toISOString() })
    return NextResponse.json({ error: 'Solicitud no permitida.' }, { status: 403, headers: noStore })
  }

  const action = req.nextUrl.searchParams.get('action')
  if (!isFormAction(action)) {
    return NextResponse.json({ error: 'action inválida' }, { status: 400, headers: noStore })
  }

  const limit = checkRateLimit(ip)
  if (limit.limited) {
    logAuditEvent({ type: 'rate-limited', ip, reason: 'form-token', timestamp: new Date().toISOString() })
    return NextResponse.json(
      { error: 'Demasiadas solicitudes.' },
      { status: 429, headers: { ...noStore, 'Retry-After': String(limit.retryAfter) } },
    )
  }

  return NextResponse.json({ token: issueFormToken(action) }, { headers: noStore })
}
