'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

type LenisInstance = InstanceType<typeof Lenis>

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const COARSE_POINTER_QUERY = '(pointer: coarse)'

function setNativeScrollState(root: HTMLElement, state: string) {
  root.dataset.scrollEngine = state
  root.dataset.scrollState = 'native'
  root.style.setProperty('--scroll-velocity', '0')
  root.style.setProperty('--scroll-direction', '0')
}

export default function CinematicScroll() {
  useEffect(() => {
    const root = document.documentElement
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
    const coarsePointer = window.matchMedia(COARSE_POINTER_QUERY)

    if (reducedMotion.matches) {
      setNativeScrollState(root, 'reduced')
      return undefined
    }

    if (coarsePointer.matches) {
      setNativeScrollState(root, 'native-touch')
      return undefined
    }

    let frame = 0

    const lenis = new Lenis({
      duration: 0.66,
      easing: t => 1 - Math.pow(1 - t, 3.2),
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1.08,
      touchMultiplier: 1,
      anchors: { offset: -68 },
      prevent: node => Boolean(node.closest('input, textarea, select, [role="dialog"], [data-native-scroll]')),
    })

    // Scroll no longer writes per-frame CSS variables or state attributes on
    // <html>: that restyled the whole page while scrolling and caused flicker.
    const onScroll = (_instance: LenisInstance) => {
      root.dataset.scrollEngine = 'lenis'
    }

    const raf = (time: number) => {
      lenis.raf(time)
      frame = window.requestAnimationFrame(raf)
    }

    root.dataset.scrollEngine = 'lenis'
    root.dataset.scrollState = 'settled'
    lenis.on('scroll', onScroll)
    frame = window.requestAnimationFrame(raf)

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        lenis.resize()
      }
    }

    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', onVisibility)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      setNativeScrollState(root, 'native')
    }
  }, [])

  return null
}
