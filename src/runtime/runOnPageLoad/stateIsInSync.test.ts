// @vitest-environment jsdom
// src/runtime/runOnPageLoad/stateIsInSync.test.ts

import { describe, it, expect } from 'vitest'
import { stateIsInSync } from './stateIsInSync.ts'
import { setEachState, type EachState } from '../eachState.ts'

function makeState(records: Array<[string, Element[]]>): EachState {
  return {
    listId: 'test.list',
    keyField: 'id',
    template: null,
    records: new Map(
      records.map(([key, elements], index) => [
        key,
        { item: { id: key }, index, elements, bindings: [] },
      ]),
    ),
  }
}

describe('stateIsInSync — in-sync cases', () => {
  it('returns true when the wrapper has no each state (never set)', () => {
    const wrapper = document.createElement('ul')
    expect(stateIsInSync(wrapper)).toBe(true)
  })

  it('returns true when records is empty', () => {
    const wrapper = document.createElement('ul')
    setEachState(wrapper, makeState([]))
    expect(stateIsInSync(wrapper)).toBe(true)
  })

  it('returns true when all record elements are in the wrapper', () => {
    const wrapper = document.createElement('ul')
    const li_a = document.createElement('li')
    const li_b = document.createElement('li')
    wrapper.append(li_a, li_b)
    setEachState(wrapper, makeState([['a', [li_a]], ['b', [li_b]]]))
    expect(stateIsInSync(wrapper)).toBe(true)
  })

  it('returns true when a record has an empty elements array (stub, nothing to check)', () => {
    const wrapper = document.createElement('ul')
    setEachState(wrapper, makeState([['a', []]]))
    expect(stateIsInSync(wrapper)).toBe(true)
  })

  it('returns true when the wrapper is attached to the document and contains the elements', () => {
    const wrapper = document.createElement('ul')
    document.body.appendChild(wrapper)
    const li = document.createElement('li')
    wrapper.appendChild(li)
    setEachState(wrapper, makeState([['a', [li]]]))
    expect(stateIsInSync(wrapper)).toBe(true)
  })
})

describe('stateIsInSync — out-of-sync cases', () => {
  it('returns false when a record element is not in the wrapper (removed by HMR)', () => {
    const wrapper = document.createElement('ul')
    const li_a = document.createElement('li')
    const li_b = document.createElement('li')
    wrapper.append(li_a, li_b)
    setEachState(wrapper, makeState([['a', [li_a]], ['b', [li_b]]]))

    // Simulate HMR removing li_a from the DOM (state still references it)
    wrapper.removeChild(li_a)

    expect(stateIsInSync(wrapper)).toBe(false)
  })

  it('returns false when any of multiple elements per record is missing', () => {
    const wrapper = document.createElement('ul')
    const li_1 = document.createElement('li')
    const li_2 = document.createElement('li')
    wrapper.append(li_1, li_2)
    // One record with two elements (fragment row)
    setEachState(wrapper, makeState([['a', [li_1, li_2]]]))

    wrapper.removeChild(li_2)

    expect(stateIsInSync(wrapper)).toBe(false)
  })

  it('returns false when a record element is removed and the record is later in the map (short-circuit on first out-of-sync)', () => {
    const wrapper = document.createElement('ul')
    const li_a = document.createElement('li')
    const li_b = document.createElement('li')
    wrapper.append(li_a, li_b)
    setEachState(wrapper, makeState([['a', [li_a]], ['b', [li_b]]]))

    wrapper.removeChild(li_b)  // second record out of sync

    expect(stateIsInSync(wrapper)).toBe(false)
  })

  it('detects elements that moved outside the wrapper (into a sibling)', () => {
    const wrapper = document.createElement('ul')
    const other = document.createElement('div')
    document.body.append(wrapper, other)
    const li = document.createElement('li')
    wrapper.appendChild(li)
    setEachState(wrapper, makeState([['a', [li]]]))

    // Move the li out of the wrapper — no longer contained
    other.appendChild(li)

    expect(stateIsInSync(wrapper)).toBe(false)
  })
})
