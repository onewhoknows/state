// src/runtime/wire/wireEach/collectEachItems.ts
//
// Scan direct children of an each wrapper and group elements that carry a
// `data-each-item` attribute by their key value.
//
// - Elements without data-each-item are skipped (not each items — could be
//   a template element, a header, other content).
// - The template child itself (data-each-item="__KEY__") is skipped — it's a
//   placeholder clone, not an actual item.
// - Fragment children produce multiple elements per key — all grouped under the
//   same key, preserving document order.

const EACH_ITEM_ATTR = 'data-each-item'

export function collectEachItems(wrapper: Element): Map<string, Element[]> {
  const eachItems = new Map<string, Element[]>()

  for (const child of Array.from(wrapper.children)) {
    const keyValue = child.getAttribute(EACH_ITEM_ATTR)
    if (!keyValue) continue
    if (keyValue === '__KEY__') continue

    let arr = eachItems.get(keyValue)
    if (!arr) {
      arr = []
      eachItems.set(keyValue, arr)
    }
    arr.push(child)
  }

  return eachItems
}
