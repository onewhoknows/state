// src/be/types.ts
//
// Element-union types shared by the `on*` helpers. These are the types that
// the `EventWith<E>` constraint narrows against — a `buttonAction` (expects
// `EventWith<HTMLButtonElement>`) fails `onInput`'s constraint and is rejected
// at compile time.

export type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
