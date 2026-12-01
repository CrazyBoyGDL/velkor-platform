import type { StaticImageData } from 'next/image'
import type { MediaAsset } from '@/lib/strapiMedia'
import network from '@/assets/photos/network-patch-panel.jpg'
import identity from '@/assets/photos/identity-mfa-laptop-phone.jpg'
import cctv from '@/assets/photos/cctv-cameras.jpg'
import datacenter from '@/assets/photos/hero-datacenter-engineer.jpg'

// Imagen de respaldo con relación temática cuando el CMS no trae portada.
// Créditos en docs/PHOTO_CREDITS.md.
const THEMES: Array<{ match: RegExp; photo: StaticImageData; alt: string }> = [
  { match: /cctv|c[aá]mara|video|nvr|axis/i, photo: cctv, alt: 'Cámaras de seguridad IP instaladas en muro' },
  { match: /identidad|entra|intune|mfa|zero.?trust|acceso|m365|microsoft/i, photo: identity, alt: 'Verificación de acceso con laptop y teléfono' },
  { match: /vlan|red(es)?\b|fortinet|fortigate|firewall|segment|switch|network/i, photo: network, alt: 'Panel de parcheo con cables de red' },
]

export function themePhoto(...texts: Array<string | null | undefined>): { photo: StaticImageData; alt: string } {
  const haystack = texts.filter(Boolean).join(' ')
  return THEMES.find(t => t.match.test(haystack)) ?? { photo: datacenter, alt: 'Ingeniera revisando un centro de datos' }
}

export function fallbackCover(...texts: Array<string | null | undefined>): MediaAsset {
  const { photo, alt } = themePhoto(...texts)
  return { url: photo.src, alt, width: photo.width, height: photo.height }
}
