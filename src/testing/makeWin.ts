// src/testing/makeWin.ts

import { vi } from 'vitest'

/**
 * Fake Window for tests that don't need jsdom. Provides a minimal typed
 * object with spyable properties — location, scrollTo, localStorage,
 * addEventListener.
 *
 *   const win = makeWin({ location: { href: 'https://example.com' } })
 *   invokeListener(scrollToTop, { win })
 *   expect(win.scrollTo).toHaveBeenCalledWith(0, 0)
 */
export function makeWin(overrides?: {
  location?: { href: string;[k: string]: unknown }
  scrollTo?: (x: number, y: number) => void
  scrollY?: number
  innerWidth?: number
  innerHeight?: number
  localStorage?: Partial<Storage>
  addEventListener?: (type: string, fn: EventListener) => void
  removeEventListener?: (type: string, fn: EventListener) => void
}): Window {
  const win = {
    location: overrides?.location ?? { href: 'http://localhost/' },
    scrollTo: overrides?.scrollTo ?? vi.fn(),
    scrollY: overrides?.scrollY ?? 0,
    innerWidth: overrides?.innerWidth ?? 1024,
    innerHeight: overrides?.innerHeight ?? 768,
    localStorage: overrides?.localStorage ?? ({
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    } as unknown as Storage),
    addEventListener: overrides?.addEventListener ?? vi.fn(),
    removeEventListener: overrides?.removeEventListener ?? vi.fn(),
  }
  return win as unknown as Window
}
