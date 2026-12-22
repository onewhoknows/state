// src/compile/__fixtures__/nested/login.state.ts

import { signal, eventListener } from '../state.ts'

export const email = signal('')
export const password = signal('')

export const setEmail = eventListener((e: Event & { target: HTMLInputElement }) => {
  email.set(e.target.value)
})
