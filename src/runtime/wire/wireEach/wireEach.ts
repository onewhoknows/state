// src/runtime/wire/wireEach/wireEach.ts
//
// Handle `data-state-each` — list reconciliation entry point.
//
// Flow:
//   1. Read attributes + lookup list signal
//   2. Find template + collect existing each item elements
//   3. Build EachState + register in WeakMap
//   4. Wire existing each item descendants (bindings register with state)
//   5. Prime lastItems + itemsByKey from initial list
//   6. Subscribe — skip initial diff if SSR count matches list length

import { diff } from './diff.ts'
import { wireTree } from '../wireTree.ts'
import { lookup } from '../../registry.ts'
import type { Signal } from '../../../types.ts'
import { collectEachItems } from './collectEachItems.ts'
import { subscribeSkipFirst } from './subscribeSkipFirst.ts'
import { primeEachStateFromList } from './primeEachStateFromList.ts'
import { findTemplateInChildren } from './findTemplateInChildren.ts'
import { setEachState, getEachState, type EachState } from '../../eachState.ts'

const EACH_ATTR = 'data-state-each'
const KEY_ATTR = 'data-state-key'

export function wireEach(wrapper: Element): void {
  const prev = getEachState(wrapper)
  prev?.cleanup?.()

  const listId = wrapper.getAttribute(EACH_ATTR)
  const keyField = wrapper.getAttribute(KEY_ATTR)
  if (!listId || !keyField) return

  const listSignal = lookup(listId)
  if (!listSignal || listSignal.__kind !== 'signal') return

  const template = findTemplateInChildren(wrapper)
  const feEachItems = collectEachItems(wrapper)

  const state: EachState = {
    listId,
    keyField,
    template,
    feEachItems,
    bindings: new Map(),
    lastItems: new Map(),
    itemsByKey: new Map(),
  }
  setEachState(wrapper, state)

  // Wire existing each item descendants — bindings register with each state.
  // Must run BEFORE subscribe: on mismatch, the initial subscribe fires a
  // diff that applies bindings. If they weren't registered first, they'd
  // never apply (and lastItems would be populated, so subsequent identical-
  // value diffs would skip them too).
  for (const elements of feEachItems.values()) {
    for (const rowEl of elements) wireTree(rowEl)
  }

  const initialList = (listSignal as Signal<unknown[]>).get() as Array<Record<string, unknown>>
  primeEachStateFromList(state, initialList)

  const diffFn = () => diff(wrapper, state)

  // Skip initial diff when SSR item count matches list length — the DOM is
  // already correct by construction (hydrate sets client state = SSR JSON =
  // server state), so the initial diff would be a no-op verification pass.
  // On mismatch (hydration mismatch), run the initial diff to correct the DOM.
  const ssrMatchesList = feEachItems.size === initialList.length
  state.cleanup = ssrMatchesList
    ? subscribeSkipFirst(listSignal as Signal<unknown[]>, diffFn)
    : (listSignal as Signal<unknown[]>).subscribe(diffFn)
}
