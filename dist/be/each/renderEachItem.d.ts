import type { Child } from 'hono/jsx';
import type { EachItemAccessor } from '../../types.ts';
export declare function renderEachItem<T>(render: (row: EachItemAccessor<T>, feIndex: number) => Child, rowAccessor: EachItemAccessor<T>, rowKeyValue: string, feIndex: number): Child;
//# sourceMappingURL=renderEachItem.d.ts.map