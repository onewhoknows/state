/**
 * Re-apply `data-state-attribute` — parse the condition/value payload,
 * check the condition signal, and set/remove the named attribute (or set
 * it to the valueSignal's current value for dynamic values).
 *
 * Skips `__each-item__` conditions (per-row bindings are reconciled by
 * `wireEach`). No-op on invalid JSON or non-subscribable sources.
 */
export declare function reapplyAttribute(el: Element): void;
//# sourceMappingURL=reapplyAttribute.d.ts.map