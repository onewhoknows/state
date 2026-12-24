// src/fe/index.ts

export { signal } from './signal.ts'
export { computed } from './computed.ts'
export { eventListener } from './eventListener.ts'
export { mountListener } from './mountListener.ts'
export { changeListener } from './changeListener.ts'
export { batch } from './batch.ts'
export { createSignals } from './createSignals.ts'
export { register, transferSignals, rewireChangeListeners, runOnPageLoad, runOnDemand } from '../runtime/index.ts'
export { push, unshift, removeAt, removeWhere, upsert, updateAt, assign, move } from './helpers/index.ts'

export type {
  Signal,
  Computed,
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
  ResolveSpecRow,
  ResolveSpecArgs,
  EachField,
  RowAccessor,
  CreateSignalsOptions,
  MoveTarget,
} from '../types.ts'
