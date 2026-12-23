// src/testing/createMountContext.ts (restore)

import type { MountContext } from '../fe/types.ts'
import { makeDomContext } from '../fe/makeDomContext.ts'

export function createMountContext(el?: Element): MountContext {
  return makeDomContext(el) as MountContext
}
