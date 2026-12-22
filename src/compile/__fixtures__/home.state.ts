// src/compile/__fixtures__/home.state.ts

import { signal, computed, eventListener } from './state.ts'

export const num1 = signal(0)
export const num2 = signal(0)
export const sum = computed(() => num1.get() + num2.get())
export const isPositive = computed(() => sum.get() > 0)

export const setNum1 = eventListener((e: Event & { target: HTMLInputElement }) => {
  num1.set(Number(e.target.value))
})

export const setNum2 = eventListener((e: Event & { target: HTMLInputElement }) => {
  num2.set(Number(e.target.value))
})

// Non-state export — must be filtered out by the compile engine
export const HELPER = 'not a state export'

// Export with __kind but not a valid state kind — exercises the STATE_KINDS.has filter
export const NOT_A_STATE_KIND = { __kind: 'other' as const }
