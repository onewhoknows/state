/**
 * Return all `data-state-*` and `data-each-*` attributes on an element as a
 * flat object — attribute name → parsed value. JSON-parseable values come
 * back parsed (event/change/mount/attribute payloads); string values (signal
 * ids, each keys) come back as-is. Wired-markers excluded.
 */
export declare function getStateAttrs(el: Element): Record<string, unknown>;
//# sourceMappingURL=getStateAttrs.d.ts.map