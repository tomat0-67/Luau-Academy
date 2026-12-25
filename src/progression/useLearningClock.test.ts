import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { statistics } from './store'
import { useLearningClock } from './useLearningClock'

describe('temps d’apprentissage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
    vi.spyOn(document, 'hasFocus').mockReturnValue(true)
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
  })
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

  it('compte le temps actif et suspend le suivi après perte de focus ou inactivité', () => {
    const { rerender, unmount } = renderHook(({ active }) => useLearningClock(active), { initialProps: { active: true } })
    act(() => vi.advanceTimersByTime(5000))
    expect(statistics().seconds).toBe(5)
    act(() => { window.dispatchEvent(new Event('blur')); vi.advanceTimersByTime(10000) })
    expect(statistics().seconds).toBe(5)
    act(() => { window.dispatchEvent(new Event('focus')); vi.advanceTimersByTime(65000) })
    expect(statistics().seconds).toBe(65)
    act(() => { window.dispatchEvent(new Event('keydown')); vi.advanceTimersByTime(5000) })
    expect(statistics().seconds).toBe(70)
    rerender({ active: false })
    act(() => vi.advanceTimersByTime(10000))
    expect(statistics().seconds).toBe(70)
    unmount()
  })
})
