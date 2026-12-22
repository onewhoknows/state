// src/testing/createMountContext.ts
//
// Stub `MountContext` for tests that verify mountListener actions receive
// the right shape. Uses the current jsdom document/window — call inside a
// jsdom-environment test.

import type { MountContext } from '../fe/mountListener.ts'

export function createMountContext(el?: Element): MountContext {
  return {
    doc: document,
    win: window,
    html: document.documentElement,
    body: document.body,
    el: el ?? document.createElement('div'),
  }
}
