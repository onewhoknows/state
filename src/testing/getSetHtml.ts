//state/src/testing/getSetHtml.ts

/** Read `data-state-html` — the signal id bound to innerHTML. */
export function getSetHtml(el: Element): string | null {
  return el.getAttribute('data-state-html')
}
