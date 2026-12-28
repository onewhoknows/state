// src/testing/vitest.ts
//
// Vitest entry point for @onewhoknows/state/testing.
//
// Usage:
//   import '@onewhoknows/state/testing/vitest'
//
// Side effect: registers custom matchers on `expect` and augments Vitest's
// `Matchers<R>` interface so `.toHaveOnEvent(...)` etc. typecheck.
//
// No exports — pure side-effect module. Users who need the raw matcher
// functions import them from `./matchers/*` directly (rare).

import { expect } from 'vitest'
import type {
  OnEventPayload,
  OnChangePayload,
  OnMountPayload,
  SetAttributePayload,
  AsymmetricMatcher,
} from '../types.ts'
import { toHaveOnEvent } from './matchers/toHaveOnEvent.ts'
import { toHaveOnChange } from './matchers/toHaveOnChange.ts'
import { toHaveOnMount } from './matchers/toHaveOnMount.ts'
import { toHaveText } from './matchers/toHaveText.ts'
import { toHaveModel } from './matchers/toHaveModel.ts'
import { toHaveHtml } from './matchers/toHaveHtml.ts'
import { toHaveAttribute } from './matchers/toHaveAttribute.ts'
import { toHaveEach } from './matchers/toHaveEach.ts'
import { toHaveEachTemplate } from './matchers/toHaveEachTemplate.ts'
import { toHaveStateAttrs } from './matchers/toHaveStateAttrs.ts'

// Ambient augmentation — merges our matchers into Vitest's global `expect`.
// The `declare module` block IS module augmentation because this file has
// imports (making it a module). Emitted to vitest.d.ts on build, so users
// importing `@onewhoknows/state/testing/vitest` get the types automatically.
declare module 'vitest' {
  interface Matchers<R> {
    toHaveOnEvent(
      eventName: string,
      expected: string | Partial<OnEventPayload> | AsymmetricMatcher,
    ): R
    toHaveOnChange(
      expected: string | Partial<OnChangePayload> | AsymmetricMatcher,
    ): R
    toHaveOnMount(
      expected: string | Partial<OnMountPayload> | AsymmetricMatcher,
    ): R
    toHaveText(expected: string | AsymmetricMatcher): R
    toHaveModel(expected: string | AsymmetricMatcher): R
    toHaveHtml(expected: string | AsymmetricMatcher): R
    toHaveAttribute(
      expected: Partial<SetAttributePayload> | AsymmetricMatcher,
    ): R
    toHaveEach(
      expected: { list: string; key: string } | AsymmetricMatcher,
    ): R
    toHaveEachTemplate(): R
    /** Assert the node carries state attributes matching the expected partial map. */
    toHaveStateAttrs(
      expected: Record<string, unknown> | AsymmetricMatcher,
    ): R
  }
}

// Register with Vitest. `expect.extend` binds `this` to the matcher context
// (with `equals`, `isNot`, `utils`) — required for our `this: any` impls.
expect.extend({
  toHaveOnEvent,
  toHaveOnChange,
  toHaveOnMount,
  toHaveText,
  toHaveModel,
  toHaveHtml,
  toHaveAttribute,
  toHaveEach,
  toHaveEachTemplate,
  toHaveStateAttrs,
})
