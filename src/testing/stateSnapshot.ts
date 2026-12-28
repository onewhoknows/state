// src/testing/stateSnapshot.ts

import { Fragment } from 'hono/jsx'
import type { Child } from 'hono/jsx'
import type { StateSnapshotNode } from '../types.ts'

const STATE_ATTR_PREFIXES = ['data-state-', 'data-each-'] as const

function isStateAttr(name: string): boolean {
  for (const prefix of STATE_ATTR_PREFIXES) {
    if (name.startsWith(prefix)) return true
  }
  return false
}

/**
 * Fragment check — parameter is a vnode object (stateSnapshot's caller
 * guarantees `node` is object-typed by the null/primitive/array checks
 * before reaching these helpers). No early guard needed.
 */
function isFragment(node: { tag?: unknown }): boolean {
  return node.tag === Fragment
}

/**
 * Element check — same contract as isFragment. Non-string tags (functions,
 * symbols) are not elements.
 */
function isElement(node: { tag?: unknown }): boolean {
  if (typeof node.tag === 'string') return true
  // Hono /dom intrinsics — form, input, button, select, textarea, label.
  // Their function names are lowercase, matching HTML tag convention.
  if (typeof node.tag === 'function') {
    const name = (node.tag as Function).name
    return name.length > 0 && name === name.toLowerCase()
  }
  return false
}

export function stateSnapshot(
  node: Child,
): StateSnapshotNode | StateSnapshotNode[] | null {
  if (node == null) return null
  if (typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean') return null

  if (Array.isArray(node)) {
    const out: StateSnapshotNode[] = []
    for (const child of node) {
      const snap = stateSnapshot(child)
      if (snap === null) continue
      if (Array.isArray(snap)) out.push(...snap)
      else out.push(snap)
    }
    return out.length === 0 ? null : out
  }

  const v = node as { tag?: unknown; props?: Record<string, unknown>; children?: Child }

  // Fragment: transparent, flatten into parent
  if (isFragment(v)) return stateSnapshot(v.children ?? null)

  // Not an element (function component, unresolved, etc.) — skip
  if (!isElement(v)) return null

  const props: Record<string, string> = {}
  for (const [key, val] of Object.entries(v.props ?? {})) {
    if (!isStateAttr(key)) continue
    if (typeof val === 'string') props[key] = val
  }

  const children = stateSnapshot(v.children ?? null)
  
  return {
    tag: typeof v.tag === 'function' && v.tag.name
      ? v.tag.name
      : (v.tag as string),
    props,
    children: children === null ? [] : (Array.isArray(children) ? children : [children]),
  }
}
