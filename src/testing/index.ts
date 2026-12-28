// src/testing/index.ts

// Context builders
export { makeEvent } from './makeEvent.ts'
export { makeEventContext } from './makeEventContext.ts'
export { makeChangeContext } from './makeChangeContext.ts'
export { makeMountContext } from './makeMountContext.ts'

// Listener invocation helpers (type-safe)
export { invokeListener } from './invokeListener.ts'
export { invokeChangeListener } from './invokeChangeListener.ts'
export { invokeMountListener } from './invokeMountListener.ts'

// Vnode traversal
export { find } from './find.ts'
export { findAll } from './findAll.ts'

// Attribute getters
export { getOnEvent } from './getOnEvent.ts'
export { getOnChange } from './getOnChange.ts'
export { getOnMount } from './getOnMount.ts'
export { getSetText } from './getSetText.ts'
export { getModel } from './getModel.ts'
export { getSetAttribute } from './getSetAttribute.ts'
export { getSetHtml } from './getSetHtml.ts'
export { getSetSignal } from './getSetSignal.ts'
export { getEachConfig } from './getEachConfig.ts'
export { getEachTemplate } from './getEachTemplate.ts'
export { getStateAttrs } from './getStateAttrs.ts'

// Reset
export { resetTestState } from './resetTestState.ts'

// Async flushing
export { flush } from './flush.ts'

// Full DOM integration
export { renderToDom } from './renderToDom.ts'

// Snapshot
export { stateSnapshot } from './stateSnapshot.ts'

// Re-export the payload types users will need to annotate assertions
export type {
  OnEventPayload,
  OnChangePayload,
  OnMountPayload,
  SetAttributePayload,
  EachConfigPayload,
  OnEventPayloadExpected,
  OnChangePayloadExpected,
  OnMountPayloadExpected,
  SetAttributePayloadExpected,
  EachConfigExpected,
  StateRef,
  ActionRef,
  AsymmetricMatcher,
  Vnode,
  StateNode,
  ParsedSelector,
  RenderedDom,
  StateSnapshotNode,
} from '../types.ts'
