// src/be/each/each.tsx
//
// Server-side render for `each()`. Orchestrates:
// 1. Validate keys (unique, non-null)
// 2. Render each row with data-each-row attribute
// 3. Render the template row (key = __KEY__ placeholder) in a <template>
// 4. Build the wrapper with rows + template as children

import type { Child } from 'hono/jsx'
import { getId } from '../ids.ts'
import { makeRow, makeTemplateRow } from '../makeRow.ts'
import { validateKeys } from './validateKeys.ts'
import { renderRow } from './renderRow.ts'
import { buildWrapper } from './buildWrapper.tsx'
import type { EachConfig } from './eachTypes.ts'

export function each<T>(config: EachConfig<T>): Child {
  const { list, key, render, wrapper } = config
  const listId = getId(list, 'each')
  const keyField = String(key)

  const items = list.get()

  validateKeys(items as Array<Record<string, unknown>>, keyField)

  const rows: Child[] = items.map((item) => {
    const keyValue = (item as Record<string, unknown>)[keyField] as string | number
    return renderRow(render, makeRow(keyValue, item), String(keyValue))
  })

  const templateContent = renderRow(render, makeTemplateRow<T>(), '__KEY__')
  const template = (
    <template data-each-template="">
      {templateContent}
    </template>
  )

  return buildWrapper(wrapper, listId, keyField, rows, template)
}
