import type { Action } from './types.ts';
export type MountContext = {
    doc: Document;
    win: Window;
    html: HTMLElement;
    body: HTMLElement;
    el: Element;
};
export declare function mountListener<A extends any[] = [], R = void>(fn: (context: MountContext, ...args: A) => R): Action<[MountContext, ...A], R>;
//# sourceMappingURL=mountListener.d.ts.map