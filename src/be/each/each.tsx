// state/src/be/each/each.tsx

import { getId } from '../ids.ts'
import type { Child } from 'hono/jsx'
import type { EachConfig } from '../../types.ts'
import { validateKeys } from './validateKeys.ts'
import { buildWrapper } from './buildWrapper.tsx'
import { renderEachItem } from './renderEachItem.ts'
import { makeEachItem, makeTemplateEachItem } from '../../makeEachItem/makeEachItem.ts'


/** @see [❤️ Documentation](../../docs/be/each.md) */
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
