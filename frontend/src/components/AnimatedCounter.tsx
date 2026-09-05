'use client'

import { useEffect, useState, useRef } from 'react'

export function AnimatedCounter({ end, suffix = '', duration = 2000 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const counted = useRef(false)
  const raf = useRef<number>(0)
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 2000
  const safeEnd = Number.isFinite(end) ? end : 0

  useEffect(() => {
    counted.current = false
    setCount(0)
  }, [safeEnd])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true
          if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
            setCount(safeEnd)
            return
          }
          const startTime = performance.now()
          const step = (time: number) => {
            const progress = Math.min((time - startTime) / safeDuration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setCount(Math.floor(eased * safeEnd))
            if (progress < 1) raf.current = requestAnimationFrame(step)
          }
          raf.current = requestAnimationFrame(step)
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf.current)
    }
  }, [safeEnd, safeDuration])

  return <span ref={ref}>{count}{suffix}</span>
}
