// state/src/testing/getModel.ts

/** Read `data-state-model` — the signal id bound to the input. */
export function getModel(el: Element): string | null {
  return el.getAttribute('data-state-model')
}
