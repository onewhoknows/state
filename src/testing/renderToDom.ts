// state/src/testing/renderToDom.ts

import type { Child } from 'hono/jsx'
import { render } from 'hono/jsx/dom'
import type { RenderedDom } from '../types.ts'
import { getEachState } from '../runtime/eachState.ts'
import { wireTree } from '../runtime/wire/wireTree.ts'

/**
 * Render a vnode into a live DOM container and wire all state bindings.
 * Returns the container and a cleanup function for teardown.
 *
 *   const { root, cleanup } = renderToDom(<Calculator />)
 *   // interact with root.querySelector(...)
 *   cleanup()  // in afterEach
 *
 * Internally: mounts the vnode into a `<div>` via `hono/jsx/dom`'s `render`,
 * then calls `wireTree` on the container so every `data-state-*` attribute
 * gets wired (event listeners, model bindings, each reconciliation, etc.).
 *
 * `cleanup` unsubscribes each wrappers and changeListeners (the two
 * subscription types that hold strong refs to elements) and removes the
 * container. Other bindings use WeakRef and clean up on GC.
 *
 * Requires a DOM environment (jsdom).
 */
export function renderToDom(component: Child): RenderedDom {
  const root = document.createElement('div')
  document.body.appendChild(root)

  render(component, root)
  wireTree(root)

  return {
    root,
    cleanup: () => {
      for (const wrapper of root.querySelectorAll('[data-state-each]')) {
        getEachState(wrapper)?.cleanup?.()
      }
      for (const el of root.querySelectorAll('[data-state-on-change]')) {
        const unsubs = (el as unknown as { __changeListenerUnsubs?: Array<() => void> }).__changeListenerUnsubs
        if (Array.isArray(unsubs)) for (const u of unsubs) u()
      }
      root.remove()
    },
  }
}
