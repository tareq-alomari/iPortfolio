import type { ReactNode } from 'react'

/**
 * Route transition shell: remounts on navigation for a fast,
 * purposeful page-enter (350ms). Reduced-motion disables it via CSS.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-page-enter motion-reduce:animate-none">{children}</div>
}
