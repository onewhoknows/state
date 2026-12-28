import type { Child } from 'hono/jsx';
import type { RenderedDom } from '../types.ts';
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
export declare function renderToDom(component: Child): RenderedDom;
//# sourceMappingURL=renderToDom.d.ts.map