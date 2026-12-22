// src/compile/__fixtures__/nested/login.state.ts

import { signal, action } from '../state.ts'

export const email = signal('')
export const password = signal('')

export const setEmail = action((e: Event & { target: HTMLInputElement }) => {
  email.set(e.target.value)
})
