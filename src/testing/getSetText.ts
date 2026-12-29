// state/src/testing/getSetText.ts

/** Read `data-state-text` — the signal id bound to textContent. */
export function getSetText(el: Element): string | null {
  return el.getAttribute('data-state-text')
}
