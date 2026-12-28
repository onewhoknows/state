import type { StateNode } from '../../types.ts'
import { getEachTemplate } from '../getEachTemplate.ts'

/** Vitest matcher: assert the wrapper contains a `<template data-each-template>` descendant. */
export function toHaveEachTemplate(
  this: any,
  received: StateNode,
): { pass: boolean; message: () => string } {
  const template = getEachTemplate(received)
  const pass = template !== null
  return {
    pass,
    message: () =>
      this.isNot
        ? `expected element NOT to have a <template data-each-template> descendant`
        : `expected element to have a <template data-each-template> descendant`,
  }
}
