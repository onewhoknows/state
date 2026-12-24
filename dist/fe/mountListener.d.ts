import type { Action, MountContext, MountListenerSpec, ResolveMountSpecEl, ResolveMountSpecArgs } from './types.ts';
export declare function mountListener<S extends MountListenerSpec = {}>(fn: (ctx: MountContext<ResolveMountSpecEl<S>, ResolveMountSpecArgs<S>>) => void): Action<[MountContext<ResolveMountSpecEl<S>, ResolveMountSpecArgs<S>>], void>;
//# sourceMappingURL=mountListener.d.ts.map