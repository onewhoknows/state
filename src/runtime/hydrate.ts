// src/runtime/hydrate.ts
//
// Read `<script type="application/json" id="onewhoknows-state">` and set each
// registered signal to its server-rendered value. Computeds recompute
// automatically; actions have no state to hydrate.
//
// Called by runOnPageLoad before wiring — hydration must complete before
// subscribers attach, so the first subscribe call (immediate, with current
// value) reflects the SSR state and the DOM matches what the server rendered.

import { lookup } from './registry.ts'

const STATE_SCRIPT_ID = 'onewhoknows-state'

export function hydrate(): void {
  const script = document.getElementById(STATE_SCRIPT_ID)
  if (!script || !script.textContent) return

  let data: Record<string, unknown>
  try {
    data = JSON.parse(script.textContent)
  } catch {
    console.error(`@onewhoknows/state: failed to parse #${STATE_SCRIPT_ID}`)
    return
  }

  for (const [id, value] of Object.entries(data)) {
    const source = lookup(id)
    if (!source) continue

    if (source.__kind === 'signal') {
      source.set(value)
    } else if (source.__kind === 'array') {
      source.set(value as unknown[])
    } else if (source.__kind === 'object') {
      source.set(value)
    }
  }
}
