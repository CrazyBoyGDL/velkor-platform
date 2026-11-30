'use client'

import { useEffect, useRef } from 'react'

// Marco HUD que sigue al cursor sobre superficies interactivas: esquinas de 1 px
// y un foco de luz bajo el puntero. Un solo elemento fijo (sin tocar el DOM de
// las tarjetas), solo con mouse/trackpad y desactivado con reduced-motion.
const SURFACES = [
  '[data-tech-surface]',
  '.card',
  '.home-service-card',
  '.home-trust__item',
  '.home-decision-item',
  '.home-case-panel',
  '.human-field-panel',
  '.contact-service-option',
  '.intelligence-brief-featured',
  '.intelligence-brief-row',
].join(',')

export default function TechPointer() {
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const frame = frameRef.current
    if (!fine.matches || reduced.matches || !frame) return

    let current: Element | null = null
    let raf = 0
    let lastX = 0
    let lastY = 0

    const hide = () => {
      current = null
      frame.dataset.active = 'false'
    }

    const paint = () => {
      raf = 0
      if (!current) return
      const r = current.getBoundingClientRect()
      frame.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`
      frame.style.width = `${r.width}px`
      frame.style.height = `${r.height}px`
      frame.style.borderRadius = getComputedStyle(current).borderRadius
      frame.style.setProperty('--mx', `${lastX - r.left}px`)
      frame.style.setProperty('--my', `${lastY - r.top}px`)
      frame.dataset.active = 'true'
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      lastX = e.clientX
      lastY = e.clientY
      const target = (e.target as Element | null)?.closest?.(SURFACES) ?? null
      if (!target) { if (current) hide(); return }
      current = target
      if (!raf) raf = requestAnimationFrame(paint)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', hide, { passive: true })
    document.addEventListener('pointerleave', hide)
    return () => {
      document.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', hide)
      document.removeEventListener('pointerleave', hide)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={frameRef} className="tech-frame" data-active="false" aria-hidden="true">
      <i className="tech-frame__c tech-frame__c--tl" />
      <i className="tech-frame__c tech-frame__c--tr" />
      <i className="tech-frame__c tech-frame__c--bl" />
      <i className="tech-frame__c tech-frame__c--br" />
    </div>
  )
}
