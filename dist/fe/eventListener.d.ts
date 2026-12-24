import type { Action, EventBag, EventContext, EventWith, EventListenerSpec, ResolveSpecEl, ResolveSpecRow, ResolveSpecArgs } from './types.ts';
export declare function eventListener<S extends EventListenerSpec = {}>(fn: (ctx: EventContext<ResolveSpecEl<S>, ResolveSpecRow<S>, ResolveSpecArgs<S>>) => void): Action<[
    EventWith<ResolveSpecEl<S>>,
    EventBag<ResolveSpecRow<S>, ResolveSpecArgs<S>>
], void>;
//# sourceMappingURL=eventListener.d.ts.map