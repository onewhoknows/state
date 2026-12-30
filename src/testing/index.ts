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

// Attribute getters (Element-only now)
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

// Reset + async + full DOM integration
export { resetTestState } from './resetTestState.ts'
export { flush } from './flush.ts'
export { renderToDom } from './renderToDom.ts'


export { makeDoc } from './makeDoc.ts'
export { makeWin } from './makeWin.ts'
export { makeClickContext } from './makeClickContext.ts'
export { makeInputContext } from './makeInputContext.ts'
export { makeSubmitContext } from './makeSubmitContext.ts'

// Type re-exports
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
  RenderedDom,
} from '../types.ts'
