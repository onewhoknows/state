// src/runtime/wire/wireEach/substituteKey.ts
//
// Replace `__KEY__` placeholders with the actual key value in an element's
// attributes. Used by `cloneTemplateEachItem` when cloning a template for a new
// list item.

export function substituteKey(el: Element, keyValue: string): void {
  for (const attrName of el.getAttributeNames()) {
    const attrValue = el.getAttribute(attrName)
    if (!attrValue || !attrValue.includes('__KEY__')) continue
    el.setAttribute(attrName, attrValue.replace(/__KEY__/g, keyValue))
  }
}
