import type { AsymmetricMatcher, ActionRef, StateRef, OnEventPayloadExpected, OnChangePayloadExpected, OnMountPayloadExpected, SetAttributePayloadExpected, EachConfigExpected } from '../types.ts';
declare module 'vitest' {
    interface Matchers<R> {
        toHaveOnEvent(eventName: string, expected: ActionRef | OnEventPayloadExpected | AsymmetricMatcher): R;
        toHaveOnChange(expected: ActionRef | OnChangePayloadExpected | AsymmetricMatcher): R;
        toHaveOnMount(expected: ActionRef | OnMountPayloadExpected | AsymmetricMatcher): R;
        toHaveText(expected: StateRef | AsymmetricMatcher): R;
        toHaveModel(expected: StateRef | AsymmetricMatcher): R;
        toHaveHtml(expected: StateRef | AsymmetricMatcher): R;
        toHaveAttribute(expected: SetAttributePayloadExpected | AsymmetricMatcher): R;
        toHaveEach(expected: EachConfigExpected | AsymmetricMatcher): R;
        toHaveEachTemplate(): R;
        toHaveStateAttrs(expected: Record<string, unknown> | AsymmetricMatcher): R;
    }
}
//# sourceMappingURL=vitest.d.ts.map