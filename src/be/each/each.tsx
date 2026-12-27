// src/be/each/each.tsx
//
// Server-side render for `each()`. Orchestrates:
// 1. Validate keys (unique, non-null)
// 2. Render each child with data-each-item attribute + `_index` on the accessor
// 3. Render the template child (key = __KEY__ placeholder) in a <template>
// 4. Build the wrapper with children + template

import type { Child } from 'hono/jsx'
import { getId } from '../ids.ts'
import { validateKeys } from './validateKeys.ts'
import { renderEachItem } from './renderEachItem.ts'
import { buildWrapper } from './buildWrapper.tsx'
import type { EachConfig } from '../../types.ts'
import { makeEachItem, makeTemplateEachItem } from '../../makeEachItem/makeEachItem.ts'

export function each<T>(config: EachConfig<T>): Child {
  const { list, key, render, wrapper } = config
  const listId = getId(list, 'each')
  const keyField = String(key)

  const items = list.get()

  validateKeys(items as Array<Record<string, unknown>>, keyField)

  const eachItems: Child[] = items.map((item, feIndex) => {
    const keyValue = (item as Record<string, unknown>)[keyField] as string | number
    return renderEachItem(
      render,
      makeEachItem(keyValue, item, feIndex),
      String(keyValue),
    )
  })

  // Template child runs with __index = -1 (sentinel). The template is a
  // blueprint — a move() call inside it should be a loud no-op rather than
  // silently reordering child 0.
  const templateContent = renderEachItem(
    render,
    makeTemplateEachItem<T>(),
    '__KEY__',
  )

  const template = (
    <template data-each-template="">
      {templateContent}
    </template>
  )

  return buildWrapper(wrapper, listId, keyField, eachItems, template)
}
