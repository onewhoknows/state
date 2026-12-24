// src/fe/makeDomContext.ts
//
// Shared DomContext factory. `el` defaults to `document.documentElement` as a
// placeholder for contexts where no specific element is bound (computed,
// update). For onChange/mountListener, the caller passes the actual element.
//
// SSR-safe: returns `null`-fielded context when `document` doesn't exist.

import type { DomContext } from '../types.ts'

export function makeDomContext(el?: Element): DomContext {
  if (typeof document === 'undefined') {
    return {
      doc: null as unknown as Document,
      win: null as unknown as Window,
      html: null as unknown as HTMLElement,
      body: null as unknown as HTMLElement,
      el: null as unknown as Element,
    }
  }
  return {
    doc: document,
    win: window,
    html: document.documentElement,
    body: document.body ?? document.documentElement,
    el: el ?? document.documentElement,
  }
}
