// src/runtime/wire/wireModel.ts

import type { Signal } from '../../types.ts'
import { parseEachFieldId } from '../../be/parseEachFieldId.ts'
import { getEachState, registerEachBinding } from '../eachState.ts'
import { resolveSource } from '../resolveSource.ts'
import { lookup } from '../registry.ts'

const MODEL_ATTR = 'data-state-model'

export function wireModel(el: Element): void {
  const id = el.getAttribute(MODEL_ATTR)
  if (!id) return

  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return
  const input = el

  const parsed = parseEachFieldId(id)
  if (parsed) {
    const wrapper = el.closest('[data-state-each]')
    if (!wrapper) return
    const state = getEachState(wrapper)
    if (!state) return

    const { keyValue, field } = parsed

    registerEachBinding(state, keyValue, field, (value) => {
      input.value = String(value ?? '')
    })

    input.addEventListener('input', () => {
      const listSignal = lookup(state.listId)
      if (!listSignal || listSignal.__kind !== 'signal') return
      const newValue = input.value
        ; (listSignal as Signal<unknown[]>).update(({ value }) => {
          let idx = -1
          for (let i = 0; i < value.length; i++) {
            if (String((value[i] as Record<string, unknown>)[state.keyField]) === keyValue) {
              idx = i
              break
            }
          }
          if (idx === -1) return value
          const next = [...value]
          next[idx] = { ...(value[idx] as Record<string, unknown>), [field]: newValue }
          return next
        })
    })
    return
  }

  const source = resolveSource(id)
  if (!source) return
  if (source.__kind !== 'signal' && source.__kind !== 'propSignal') return

  const elRef = new WeakRef(input)
  let unsub: (() => void) | null = null
  const callback = (v: unknown): void => {
    const derefed = elRef.deref()
    if (!derefed) {
      unsub?.()
      return
    }
    derefed.value = String(v ?? '')
  }
  unsub = source.subscribe(callback)

  input.addEventListener('input', () => {
    source.set(input.value)
  })
}
