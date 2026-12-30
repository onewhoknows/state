/**
 * Fake Window for tests that don't need jsdom. Provides a minimal typed
 * object with spyable properties — location, scrollTo, localStorage,
 * addEventListener.
 *
 *   const win = makeWin({ location: { href: 'https://example.com' } })
 *   invokeListener(scrollToTop, { win })
 *   expect(win.scrollTo).toHaveBeenCalledWith(0, 0)
 */
export declare function makeWin(overrides?: {
    location?: {
        href: string;
        [k: string]: unknown;
    };
    scrollTo?: (x: number, y: number) => void;
    scrollY?: number;
    innerWidth?: number;
    innerHeight?: number;
    localStorage?: Partial<Storage>;
    addEventListener?: (type: string, fn: EventListener) => void;
    removeEventListener?: (type: string, fn: EventListener) => void;
}): Window;
//# sourceMappingURL=makeWin.d.ts.map