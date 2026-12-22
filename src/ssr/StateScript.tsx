// src/ssr/StateScript.tsx

import type { FC } from 'hono/jsx'
import { stateToJSON } from './serialize.ts'

export const StateScript: FC<{ overrides?: Record<string, unknown> }> = ({ overrides }) => (
  <script
    id="onewhoknows-state"
    type="application/json"
    dangerouslySetInnerHTML={{ __html: stateToJSON(overrides) }}
  />
)