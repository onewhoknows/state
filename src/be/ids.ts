// src/be/ids.ts

import { isStateValue } from '../fe/isStateValue.ts'

export function getId(x: unknown, bindingName: string): string {
  if (isStateValue(x) && '__id' in x && typeof (x as { __id: unknown }).__id === 'string') {
    return (x as { __id: string }).__id
  }
  throw new Error(
    `@onewhoknows/state/${bindingName}: expected a value from @onewhoknows/state/compiled ` +
    `(a signal, computed, or action with an __id). Got ${typeof x}. ` +
    `This usually means you're passing a raw value from your .state.ts file — ` +
    `use the compiled proxy from '@onewhoknows/state/compiled' instead.`,
  )
}
