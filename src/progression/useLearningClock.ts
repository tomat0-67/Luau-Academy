import { useEffect } from 'react'
import { progressionConfig } from './config'
import { addLearningSeconds } from './store'

// Count only foreground learning time while the user is recently active.
export function useLearningClock(active: boolean) {
  useEffect(() => {
    if (!active) return
    let lastInput = Date.now()
    let lastTick = Date.now()
    let focused = document.hasFocus()
    const activity = () => { lastInput = Date.now() }
    const reset = () => { lastTick = Date.now() }
    const focus = () => { focused = true; activity(); reset() }
    const blur = () => { focused = false; reset() }
    const tick = () => {
      const now = Date.now()
      const elapsed = Math.min(now - lastTick, progressionConfig.heartbeatMs)
      if (focused && document.visibilityState === 'visible' && now - lastInput <= progressionConfig.idleAfterMs && elapsed > 0) {
        addLearningSeconds(elapsed / 1000)
      }
      lastTick = now
    }
    const timer = window.setInterval(tick, progressionConfig.heartbeatMs)
    window.addEventListener('pointerdown', activity)
    window.addEventListener('keydown', activity)
    window.addEventListener('focus', focus)
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', reset)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pointerdown', activity)
      window.removeEventListener('keydown', activity)
      window.removeEventListener('focus', focus)
      window.removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [active])
}
