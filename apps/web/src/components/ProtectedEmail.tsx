'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { SITE_DOMAIN } from '@/lib/config'

// Builds the address in the browser so it never appears in server HTML, where
// harvesting bots collect addresses for spam.
export default function ProtectedEmail({
  user = 'contacto',
  subject,
  className,
  children,
  onClick,
}: {
  user?: string
  subject?: string
  className?: string
  /** Custom content; receives the address once it is assembled. */
  children?: (address: string) => ReactNode
  onClick?: () => void
}) {
  const [address, setAddress] = useState('')

  useEffect(() => {
    setAddress([user, SITE_DOMAIN].join(String.fromCharCode(64)))
  }, [user])

  const shown = address || 'Correo de contacto'
  const href = address
    ? `mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
    : undefined

  return (
    <a href={href} className={className} onClick={onClick} rel="nofollow">
      {children ? children(shown) : shown}
    </a>
  )
}
