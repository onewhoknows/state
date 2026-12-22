// src/runtime/wireModel.ts
//
// Handle `data-state-model="<signalId>"`. Two-way binding for inputs/textareas:
//   signal → input.value  (subscriber)
//   input.value → signal  (input event listener)

import { lookup } from '../registry.ts'
import type { Signal } from '../../fe/types.ts'

const MODEL_ATTR = 'data-state-model'

export function wireModel(el: Element): void {
  const id = el.getAttribute(MODEL_ATTR)
  if (!id) return

  const source = lookup(id)
  if (!source || source.__kind !== 'signal') return

  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return

  const input = el

  source.subscribe((v: unknown) => {
    input.value = String(v ?? '')
  })

  input.addEventListener('input', () => {
    ; (source as unknown as Signal<string>).set(input.value)
  })
}
