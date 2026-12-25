// src/runtime/wire/wireEach/findTemplateInChildren.ts
//
// Find the `<template data-each-template>` among DIRECT children of an each
// wrapper. Must scan only direct children — `querySelector` would find
// nested templates inside a nested `each` (they appear earlier in document
// order), causing `insertBefore(el, wrong-template)` NotFoundErrors.
//
// Returns the first matching template, or null if none.

const TEMPLATE_ATTR = 'data-each-template'

export function findTemplateInChildren(
  wrapper: Element,
): HTMLTemplateElement | null {
  for (const child of Array.from(wrapper.children)) {
    if (child.tagName === 'TEMPLATE' && child.hasAttribute(TEMPLATE_ATTR)) {
      return child as HTMLTemplateElement
    }
  }
  return null
}
