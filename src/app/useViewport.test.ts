import { describe, expect, it } from 'vitest'
import { keyboardIsVisible } from './useViewport'

describe('adaptation du clavier', () => {
  it('détecte une réduction du viewport pendant la saisie tactile', () => {
    expect(keyboardIsVisible(800, 490, true, true)).toBe(true)
    expect(keyboardIsVisible(800, 790, true, true)).toBe(false)
    expect(keyboardIsVisible(800, 490, false, true)).toBe(false)
    expect(keyboardIsVisible(800, 490, true, false)).toBe(false)
  })
})
