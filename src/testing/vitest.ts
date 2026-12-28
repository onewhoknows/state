// src/testing/vitest.ts

import { expect } from 'vitest'
import type {
  AsymmetricMatcher,
  ActionRef,
  StateRef,
  OnEventPayloadExpected,
  OnChangePayloadExpected,
  OnMountPayloadExpected,
  SetAttributePayloadExpected,
  EachConfigExpected,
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

declare module 'vitest' {
  interface Matchers<R> {
    toHaveOnEvent(
      eventName: string,
      expected: ActionRef | OnEventPayloadExpected | AsymmetricMatcher,
    ): R
    toHaveOnChange(
      expected: ActionRef | OnChangePayloadExpected | AsymmetricMatcher,
    ): R
    toHaveOnMount(
      expected: ActionRef | OnMountPayloadExpected | AsymmetricMatcher,
    ): R
    toHaveText(expected: StateRef | AsymmetricMatcher): R
    toHaveModel(expected: StateRef | AsymmetricMatcher): R
    toHaveHtml(expected: StateRef | AsymmetricMatcher): R
    toHaveAttribute(
      expected: SetAttributePayloadExpected | AsymmetricMatcher,
    ): R
    toHaveEach(expected: EachConfigExpected | AsymmetricMatcher): R
    toHaveEachTemplate(): R
    toHaveStateAttrs(expected: Record<string, unknown> | AsymmetricMatcher): R
  }
}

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
