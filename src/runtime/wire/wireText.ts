// src/runtime/wire/wireText.ts

import { getEachState, registerEachBinding } from '../eachState.ts'
import { parseEachFieldId } from '../../be/parseEachFieldId.ts'
import { resolveSource } from '../resolveSource.ts'

const TEXT_ATTR = 'data-state-text'

export function wireText(el: Element): void {
  const id = el.getAttribute(TEXT_ATTR)
  if (!id) return

  const parsed = parseEachFieldId(id)
  if (parsed) {
    const wrapper = el.closest('[data-state-each]')
    if (!wrapper) return
    const state = getEachState(wrapper)
    if (!state) return

    registerEachBinding(state, parsed.keyValue, parsed.field, (value) => {
      el.textContent = String(value)
    })
    return
  }

  const source = resolveSource(id)
  if (!source) return
  if (source.__kind !== 'signal' && source.__kind !== 'computed' && source.__kind !== 'propSignal') return

  const elRef = new WeakRef(el)
  let unsub: (() => void) | null = null
  unsub = source.subscribe((value) => {
    const derefed = elRef.deref()
    if (!derefed) {
      unsub?.()
      return
    }
    derefed.textContent = String(value)
  })
}
