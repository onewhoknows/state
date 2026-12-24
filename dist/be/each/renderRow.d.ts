import type { Child } from 'hono/jsx';
import type { RowAccessor } from '../../fe/types.ts';
export declare function renderRow<T>(render: (row: RowAccessor<T>) => Child, rowAccessor: RowAccessor<T>, rowKeyValue: string): Child;
//# sourceMappingURL=renderRow.d.ts.map