// src/testing/createChangeContext.ts

import type { ChangeContext } from '../fe/types.ts'
import { makeDomContext } from '../fe/makeDomContext.ts'

export function createChangeContext(el?: Element): ChangeContext {
  return makeDomContext(el) as ChangeContext
}
