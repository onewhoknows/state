// src/runtime/wireModel.ts
//
// Handle `data-state-model="<signalId>"`. Two-way binding for inputs/textareas:
//   signal → input.value  (subscriber)
//   input.value → signal  (input event listener)

import { lookup } from '../registry.ts'
import { getEachState, registerEachBinding } from '../eachState.ts'
import { parseEachFieldId } from '../../be/parseEachFieldId.ts'
import type { Signal } from '../../types.ts'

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
          // Single-pass find — early exit on match
          let idx = -1
          for (let i = 0; i < value.length; i++) {
            if (String((value[i] as Record<string, unknown>)[state.keyField]) === keyValue) {
              idx = i
              break
            }
          }
          if (idx === -1) return value

          // Single-pass copy + replace
          const next = [...value]
          next[idx] = { ...(value[idx] as Record<string, unknown>), [field]: newValue }
          return next
        })
    })
    return
  }

  const source = lookup(id)
  if (!source || source.__kind !== 'signal') return

  source.subscribe((v) => { input.value = String(v ?? '') })
  input.addEventListener('input', () => {
    ; (source as unknown as Signal<string>).set(input.value)
  })
}
