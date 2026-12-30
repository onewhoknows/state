/**
 * Re-apply `data-state-text` — read the signal and write its value to
 * `el.textContent`. Skips `__each-item__` bindings (per-row bindings are
 * reconciled by `wireEach`). No-op when the attribute is absent, points to
 * a non-subscribable source, or the id is not in the registry.
 */
export declare function reapplyText(el: Element): void;
//# sourceMappingURL=reapplyText.d.ts.map