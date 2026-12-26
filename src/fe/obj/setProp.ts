// src/fe/obj/setProp.ts

import type { ObjState } from '../../types.ts'
import { writeProp } from './writeProp.ts'

export function setProp<T extends object>(
  state: ObjState<T>,
): <K extends keyof T>(key: K, value: T[K]) => void {
  return <K extends keyof T>(key: K, value: T[K]): void => {
    writeProp(state, key, value)
  }
}
