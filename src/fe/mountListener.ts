// src/fe/mountListener.ts
//
// Marks a function as a "mount listener" — runs once when the element it's
// bound to (via BE `onMount`) is wired. Unlike `eventListener` (fires on DOM
// events), this runs immediately, receiving a `MountContext` with:
//   - doc  — the Document
//   - win  — the Window
//   - html — document.documentElement (shorthand)
//   - body — document.body (shorthand)
//   - el   — the element the `onMount` binding is placed on
//
// Return type is `Action<[MountContext, ...A]>` — same `__kind: 'action'` as
// `eventListener`, so the compile engine + compiled proxy treat it uniformly.
// Type checking prevents misuse: `MountContext` is not assignable to an event
// type, so `onEvent('click', mountListenerFn)` is a compile error and vice versa.

import type { Action } from './types.ts'

export type MountContext = {
  doc: Document
  win: Window
  html: HTMLElement
  body: HTMLElement
  el: Element
}

export function mountListener<A extends any[] = [], R = void>(
  fn: (context: MountContext, ...args: A) => R,
): Action<[MountContext, ...A], R> {
  return Object.assign(fn, { __kind: 'action' as const }) as Action<[MountContext, ...A], R>
}
