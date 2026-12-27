// src/runtime/wire/wireEach/wireEach.ts
//
// Handle `data-state-each` — list reconciliation entry point.
//
// Flow:
//   1. Read attributes + lookup list signal — VALIDATE first
//   2. Clean up previous state (if any) — only after validation succeeds
//   3. Find template + collect existing each item elements
//   4. Build EachState + register in WeakMap
//   5. Wire existing each item descendants (bindings register with state)
//   6. Prime lastItems + itemsByKey from initial list
//   7. Subscribe — skip initial diff if SSR count matches list length

import { diff } from './diff.ts'
import { wireTree } from '../wireTree.ts'
import { lookup } from '../../registry.ts'
import type { Signal } from '../../../types.ts'
import { collectEachItems } from './collectEachItems.ts'
import { wireEachFromArray } from './wireEachFromArray.ts'
import { subscribeSkipFirst } from './subscribeSkipFirst.ts'
import { primeEachStateFromList } from './primeEachStateFromList.ts'
import { findTemplateInChildren } from './findTemplateInChildren.ts'
import { setEachState, getEachState, type EachState } from '../../eachState.ts'

const KEY_ATTR = 'data-state-key'
const EACH_ATTR = 'data-state-each'

export function wireEach(wrapper: Element): void {
  // ── VALIDATE FIRST ─────────────────────────────────────────────────
  // If wireEach is called with bad config (missing attrs, unregistered
  // signal, wrong kind), don't tear down the previous working state.
  // The old subscription keeps running against the old signal — which may
  // still be alive even if it's no longer in the registry (e.g. HMR signal
  // removal — the signal object stays referenced by the old subscriber set
  // until cleanup). Preserving the old state means the element continues to
  // function until either a valid re-wire happens or the element is removed.
  const listId = wrapper.getAttribute(EACH_ATTR)
  const keyField = wrapper.getAttribute(KEY_ATTR)
  if (!listId || !keyField) return

  const listSignal = lookup(listId)
  if (!listSignal) return

  if (listSignal.__kind === 'array') {
    wireEachFromArray(wrapper, listSignal, listId, keyField)
    return
  }

  if (listSignal.__kind !== 'signal') return

  // ── CLEANUP PREVIOUS STATE ─────────────────────────────────────────
  // Valid re-wire — the old state's subscription must be torn down before
  // the WeakMap is overwritten (otherwise the old subscription fires the
  // old diff against the orphaned state forever).
  const prev = getEachState(wrapper)
  prev?.cleanup?.()

  const template = findTemplateInChildren(wrapper)
  const feEachItems = collectEachItems(wrapper)

  const state: EachState = {
    listId,
    keyField,
    template,
    children: feEachItems,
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
    for (const el of elements) {
      wireTree(el)
    }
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
