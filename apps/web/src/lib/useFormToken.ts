'use client'

import { useCallback, useEffect, useRef } from 'react'
import type { FormAction } from '@/lib/formToken'

export const FORM_TOKEN_EXPIRED = 'form-token-expired'

// Requests a signed token when the form mounts and keeps it until a submission
// succeeds (reset) or the server reports it expired (reset, then wait a few
// seconds before retrying: tokens must age before they are accepted).
export function useFormToken(action: FormAction) {
  const pending = useRef<Promise<string> | null>(null)

  const request = useCallback(() => {
    pending.current = fetch(`/api/form-token?action=${action}`, {
      cache: 'no-store',
      credentials: 'same-origin',
    })
      .then(res => (res.ok ? res.json() : {}))
      .then((data: { token?: string }) => {
        if (!data.token) pending.current = null
        return data.token ?? ''
      })
      .catch(() => {
        pending.current = null
        return ''
      })
    return pending.current
  }, [action])

  useEffect(() => {
    if (!pending.current) void request()
  }, [request])

  const take = useCallback(() => pending.current ?? request(), [request])

  const reset = useCallback(() => {
    void request()
  }, [request])

  return { take, reset }
}
