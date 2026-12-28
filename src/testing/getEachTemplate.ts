import type { StateNode, Vnode } from '../types.ts'
import { find } from './find.ts'

/** Find the `<template data-each-template>` descendant of a wrapper node. */
export function getEachTemplate(node: StateNode): StateNode | null {
  if ('querySelector' in node && typeof (node as Element).querySelector === 'function') {
    return (node as Element).querySelector('template[data-each-template]')
  }
  return find((node as Vnode).children, 'template[data-each-template]')
}
