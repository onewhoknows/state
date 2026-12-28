// src/fe/index.test.ts

import * as FE from './index.ts'
import { describe, it, expect } from 'vitest'
import type { // This `import type` fails to compile if any requdtype is missing
  Signal,
  Computed,
  BoolSignal,
  NumSignal,
  StrSignal,
  ArraySignal,
  ObjectSignal,
  PropSignal,
  Action,
  Source,
  EventWith,
  KnownEventName,
  EventFor,
  SignalOptions,
  DomContext,
  UpdateContext,
  EventContext,
  MountContext,
  ChangeContext,
  EventListenerSpec,
  MountListenerSpec,
  ChangeListenerSpec,
  ResolveSpecEl,
  ResolveSpecFeEachItem,
  ResolveSpecBeArgs,
  EachField,
  EachItemAccessor,
  CreateSignalsOptions,
} from './index.ts'


describe('fe/index — public API surface', () => {
  it('exports the documented runtime functions', () => {
    expect(Object.keys(FE).sort()).toEqual(
      [
        'arr',
        'batch',
        'bool',
        'changeListener',
        'computed',
        'createSignals',
        'domSettled',
        'eventListener',
        'getEachState',
        'mountListener',
        'num',
        'obj',
        'register',
        'rewireChangeListeners',
        'runOnDemand',
        'runOnPageLoad',
        'str',
        'transferSignals',
        'unregister',
      ].sort(),
    )
  })

  it('all runtime exports are functions', () => {
    for (const [name, val] of Object.entries(FE)) {
      expect(typeof val, `${name} should be a function`).toBe('function')
    }
  })

  it('type exports are correctly re-exported (compile-time check)', async () => {
    // The `import type` block above fails to compile if any type is missing
    expect(true).toBe(true)
  })
})
