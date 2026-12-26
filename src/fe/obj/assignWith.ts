// src/fe/obj/assignWith.ts

import type { ObjState } from '../../types.ts'
import { assign } from './assign.ts'

export function assignWith<T extends object>(
  state: ObjState<T>,
): (fn: (current: Readonly<T>) => Partial<T>) => void {
  return (fn: (current: Readonly<T>) => Partial<T>): void => {
    assign(state)(fn(state.obj))
  }
}
