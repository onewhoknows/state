// src/fe/onChange.ts
//
// Reactive side effect: run fn on registration and on every change of a
// signal or computed. Fn receives a ChangeContext — DomContext fields plus
// oldValue (undefined on first call) and newValue. Returns an unsubscribe fn.
//
// Usage:
//   const sum = computed(() => num1.get() + num2.get())
//   onChange(sum, ({ doc, newValue }) => {
//     doc.title = `Sum: ${newValue}`
//   })

import type { Signal, Computed, DomContext } from './types.ts'

export type ChangeContext<T = unknown> = DomContext & {
  oldValue: T | undefined
  newValue: T
}

export function onChange<T>(
  signal: Signal<T> | Computed<T>,
  fn: (ctx: ChangeContext<T>) => void,
): () => void {
  if (typeof document === 'undefined') {
    return () => { }
  }

  let oldValue: T | undefined = undefined
  let isFirst = true

  return signal.subscribe((newValue: T) => {
    const prevValue = isFirst ? undefined : oldValue
    isFirst = false
    oldValue = newValue

    fn({
      doc: document,
      win: window,
      html: document.documentElement,
      body: document.body ?? document.documentElement,
      el: document.documentElement,
      oldValue: prevValue,
      newValue,
    })
  })
}
