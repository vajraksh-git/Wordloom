import { useLayoutEffect, type ReactNode } from 'react'
import { useLearnerStore } from '@/state/learnerStore'

export function Providers({ children }: { children: ReactNode }) {
  const preferences = useLearnerStore(state => state.preferences)
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.contrast = preferences.highContrast ? 'high' : 'standard'
    root.dataset.text = preferences.largeText ? 'large' : 'standard'
    root.dataset.motion = preferences.reducedMotion ? 'reduced' : 'standard'
  }, [preferences])

  return children
}
