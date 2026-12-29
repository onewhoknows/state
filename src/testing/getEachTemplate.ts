// src/testing/getEachTemplate.ts

/** Find the `<template data-each-template>` descendant of a wrapper element. */
export function getEachTemplate(el: Element): Element | null {
  return el.querySelector('template[data-each-template]')
}
