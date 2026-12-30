/**
 * Fake Document for tests that don't need jsdom. Provides a minimal typed
 * object with spyable/writable properties listeners commonly touch — title,
 * body, documentElement, querySelector, createElement.
 *
 * Returns a `Document`-typed value with no cast needed. Properties not
 * provided are stubbed with sane no-ops.
 *
 *   const doc = makeDoc({ title: 'Untitled' })
 *   invokeChangeListener(changeTitle, { doc })
 *   expect(doc.title).toBe('Sum: 8')
 */
export declare function makeDoc(overrides?: {
    title?: string;
    body?: Partial<HTMLElement>;
    documentElement?: Partial<HTMLElement>;
    querySelector?: (selector: string) => Element | null;
    querySelectorAll?: (selector: string) => Element[];
    createElement?: (tag: string) => Element;
}): Document;
//# sourceMappingURL=makeDoc.d.ts.map