'use client'

import { useRef, type MouseEvent, type ReactNode } from 'react'

interface MagneticProps {
  children: ReactNode
  /** max attraction in px */
  strength?: number
  className?: string
}

/**
 * Subtle cursor attraction for primary CTAs.
 * Fine pointers only, disabled with reduced motion, no-ops on touch.
 */
export function Magnetic({ children, strength = 16, className = '' }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null)

  const enabled = () =>
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(pointer: fine)')?.matches &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

  const onMove = (e: MouseEvent) => {
    const el = ref.current
    if (!el || !enabled()) return
    const r = el.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2)
    const y = e.clientY - (r.top + r.height / 2)
    el.style.transform = `translate(${(x / r.width) * strength}px, ${(y / r.height) * strength}px)`
  }

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      className={className}
    >
      {children}
    </div>
  )
}
