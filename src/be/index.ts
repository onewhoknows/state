// src/be/index.ts

export { onEvent } from './onEvent.ts'
export { onMount } from './onMount.ts'
export { onChange } from './onChange.ts'
export { setSignal } from './setSignal.ts'
export { setText } from './setText.ts'
export { setAttribute } from './setAttribute.ts'
export { setHtml } from './setHtml.ts'
export { model } from './model.ts'
export { each } from './each/index.ts'
export { parseRowFieldId, isRowFieldId, ROW_FIELD_PREFIX } from './parseRowFieldId.ts'

// BE types — re-exported from root types.ts
export type {
  OnEventOptions,
  OnMountOptions,
  OnChangeOptions,
  ListenerOptions,
  EachOptions,
  FormControl,
} from '../types.ts'
export type { ParsedRowField } from './parseRowFieldId.ts'
