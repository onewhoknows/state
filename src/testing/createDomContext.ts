// src/testing/createDomContext.ts

import type { DomContext } from '../fe/types.ts'

export function createDomContext(el?: Element): DomContext {
  return {
    doc: document,
    win: window,
    html: document.documentElement,
    body: document.body,
    el: el ?? document.createElement('div'),
  }
}