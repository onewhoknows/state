import type { OnEventPayload, OnChangePayload, OnMountPayload, SetAttributePayload, AsymmetricMatcher } from '../types.ts';
declare module 'vitest' {
    interface Matchers<R> {
        toHaveOnEvent(eventName: string, expected: string | Partial<OnEventPayload> | AsymmetricMatcher): R;
        toHaveOnChange(expected: string | Partial<OnChangePayload> | AsymmetricMatcher): R;
        toHaveOnMount(expected: string | Partial<OnMountPayload> | AsymmetricMatcher): R;
        toHaveText(expected: string | AsymmetricMatcher): R;
        toHaveModel(expected: string | AsymmetricMatcher): R;
        toHaveHtml(expected: string | AsymmetricMatcher): R;
        toHaveAttribute(expected: Partial<SetAttributePayload> | AsymmetricMatcher): R;
        toHaveEach(expected: {
            list: string;
            key: string;
        } | AsymmetricMatcher): R;
        toHaveEachTemplate(): R;
        /** Assert the node carries state attributes matching the expected partial map. */
        toHaveStateAttrs(expected: Record<string, unknown> | AsymmetricMatcher): R;
    }
}
//# sourceMappingURL=vitest.d.ts.map