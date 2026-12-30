// src/testing/makeDoc.ts

import { vi } from 'vitest'

/**
 * Fake Document for tests that don't need jsdom. Provides a minimal typed
 * object with spyable/writable properties listeners commonly touch — title,
 * body, documentElement, querySelector, createElement.
 *
 * Returns a `Document`-typed value with no cast needed. Properties not
 * provided are stubbed with sane no-ops.
 *
 *   const doc = makeDoc({ title: 'Untitled' })
 *   invokeChangeListener(changeTitle, { doc })
 *   expect(doc.title).toBe('Sum: 8')
 */
export function makeDoc(overrides?: {
  title?: string
  body?: Partial<HTMLElement>
  documentElement?: Partial<HTMLElement>
  querySelector?: (selector: string) => Element | null
  querySelectorAll?: (selector: string) => Element[]
  createElement?: (tag: string) => Element
}): Document {
  const doc = {
    title: overrides?.title ?? '',
    body: overrides?.body ?? ({} as HTMLElement),
    documentElement: overrides?.documentElement ?? ({} as HTMLElement),
    querySelector: overrides?.querySelector ?? vi.fn(() => null),
    querySelectorAll: overrides?.querySelectorAll ?? vi.fn(() => []),
    createElement: overrides?.createElement ?? vi.fn((tag: string) => ({ tagName: tag.toUpperCase() })),
  }
  return doc as unknown as Document
}
