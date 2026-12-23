// src/runtime/rewireChangeListeners.ts
//
// Called from the compiled proxy's `import.meta.hot.accept` after
// `transferSignals` + `register` — re-wires every `data-state-on-change`
// element with the HMR-updated changeListener.
//
// Steps per element:
//   1. Call old unsubs stored on the element (detach old subscriptions)
//   2. Remove the per-element marker (`data-state-on-change-wired`)
//   3. Call wireOnChange — which looks up the NEW listener from the registry,
//      calls it (isSetup=false → runs tracking + fresh subscriptions),
//      returns new unsubs, stores them, sets the marker
//
// SSR-safe — no-op when `document` is undefined.

import { wireOnChange } from './wire/wireOnChange.ts'

export function rewireChangeListeners(): void {
  if (typeof document === 'undefined') return

  for (const el of document.querySelectorAll('[data-state-on-change]')) {
    const unsubs = (el as unknown as { __changeListenerUnsubs?: Array<() => void> }).__changeListenerUnsubs
    if (unsubs && unsubs.length > 0) {
      for (const unsub of unsubs) unsub()
    }
    ; (el as unknown as { __changeListenerUnsubs: Array<() => void> }).__changeListenerUnsubs = []
    el.removeAttribute('data-state-on-change-wired')
    wireOnChange(el)
  }
}
