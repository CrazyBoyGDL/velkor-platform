'use client'

import { LazyMotion, domAnimation } from 'framer-motion'
import type { ReactNode } from 'react'

// Carga solo las funciones de animación usadas (opacidad/transform), no el
// paquete completo de framer-motion. Los componentes usan `m.*` en vez de `motion.*`.
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>
}
