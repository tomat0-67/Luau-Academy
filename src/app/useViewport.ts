import { useEffect } from 'react'

export function keyboardIsVisible(baseline: number, visible: number, editing: boolean, coarse: boolean) {
  return coarse && editing && baseline - visible > 120
}

function editingElement(element: Element | null) {
  if (!element) return false
  if (element.closest('[contenteditable="true"]')) return true
  if (element instanceof HTMLTextAreaElement) return true
  return element instanceof HTMLInputElement &&
    !['button', 'checkbox', 'radio', 'file', 'range', 'submit', 'reset', 'color'].includes(element.type)
}

// WebViews report keyboard changes through VisualViewport or window resize.
export function useViewport() {
  useEffect(() => {
    const root = document.documentElement
    let baseline = window.visualViewport?.height ?? window.innerHeight
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const height = window.visualViewport?.height ?? window.innerHeight
        const editing = editingElement(document.activeElement)
        const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
        if (!editing) baseline = Math.max(height, window.innerHeight)
        const open = keyboardIsVisible(baseline, height, editing, coarse)
        root.dataset.keyboardOpen = String(open)
        root.style.setProperty('--visible-height', `${height}px`)
      })
    }
    const orientation = () => {
      baseline = window.visualViewport?.height ?? window.innerHeight
      update()
    }
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', orientation)
    window.visualViewport?.addEventListener('resize', update)
    document.addEventListener('focusin', update)
    document.addEventListener('focusout', update)
    update()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', orientation)
      window.visualViewport?.removeEventListener('resize', update)
      document.removeEventListener('focusin', update)
      document.removeEventListener('focusout', update)
      delete root.dataset.keyboardOpen
      root.style.removeProperty('--visible-height')
    }
  }, [])
}
