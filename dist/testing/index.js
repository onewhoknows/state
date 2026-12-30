import {
  domSettled,
  flushPersistWrites,
  getEachState,
  makeDomContext,
  resetBatch,
  resetStorageSync,
  state,
  wireTree
} from "../chunk-QP37XI57.js";
import {
  makeEachItem
} from "../chunk-O5IV23JC.js";
import {
  clearRegistry,
  signalsByKey
} from "../chunk-FBLS2P3W.js";
import {
  getEachConfig,
  getEachTemplate,
  getModel,
  getOnChange,
  getOnEvent,
  getOnMount,
  getSetAttribute,
  getSetHtml,
  getSetText,
  getStateAttrs
} from "../chunk-6IINJ74V.js";

// src/testing/makeEvent.ts
function makeEvent(type = "click", overrides) {
  const event = new Event(type);
  if (overrides?.preventDefault) event.preventDefault = overrides.preventDefault;
  if (overrides?.stopPropagation) event.stopPropagation = overrides.stopPropagation;
  if (overrides?.target !== void 0) {
    Object.defineProperty(event, "target", { value: overrides.target, configurable: true });
  }
  if (overrides?.currentTarget !== void 0) {
    Object.defineProperty(event, "currentTarget", { value: overrides.currentTarget, configurable: true });
  }
  return event;
}

// src/testing/makeEventContext.ts
function makeEventContext(overrides) {
  const el = overrides?.el ?? document.createElement("div");
  const dom = makeDomContext(el);
  const doc = overrides?.doc ?? dom.doc;
  const win = overrides?.win ?? dom.win;
  return {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el,
    event: overrides?.event ?? makeEvent(),
    feEachItem: overrides?.feEachItem ?? void 0,
    beArgs: overrides?.beArgs ?? {},
    __isEventContext: true
  };
}

// src/testing/makeChangeContext.ts
function makeChangeContext(overrides) {
  const el = overrides?.el ?? document.createElement("div");
  const dom = makeDomContext(el);
  const doc = overrides?.doc ?? dom.doc;
  const win = overrides?.win ?? dom.win;
  return {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el,
    feEachItem: overrides?.feEachItem ?? void 0,
    beArgs: overrides?.beArgs ?? {},
    __isChangeContext: true
  };
}

// src/testing/makeMountContext.ts
function makeMountContext(overrides) {
  const el = overrides?.el ?? document.createElement("div");
  const dom = makeDomContext(el);
  const doc = overrides?.doc ?? dom.doc;
  const win = overrides?.win ?? dom.win;
  return {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el,
    feEachItem: overrides?.feEachItem ?? void 0,
    beArgs: overrides?.beArgs ?? {},
    __isMountContext: true
  };
}

// src/testing/makeEachItem.ts
function makeEachItem2(keyValue, item, index = 0) {
  return makeEachItem(keyValue, item, index);
}

// src/testing/invokeListener.ts
function invokeListener(listener, overrides) {
  let feEachItem = void 0;
  if (overrides?.feEachItem !== void 0) {
    if (typeof overrides.feEachItem === "function") {
      feEachItem = overrides.feEachItem;
    } else {
      const item = overrides.feEachItem;
      const keyValue = item.id !== void 0 ? String(item.id) : "__KEY__";
      feEachItem = makeEachItem2(keyValue, overrides.feEachItem, overrides.index ?? 0);
    }
  }
  const ctx = makeEventContext({
    el: overrides?.el,
    event: overrides?.event,
    doc: overrides?.doc,
    win: overrides?.win,
    feEachItem,
    beArgs: overrides?.beArgs
  });
  listener(ctx);
  return ctx;
}

// src/testing/invokeChangeListener.ts
function invokeChangeListener(listener, overrides) {
  let feEachItem = void 0;
  if (overrides?.feEachItem !== void 0) {
    if (typeof overrides.feEachItem === "function") {
      feEachItem = overrides.feEachItem;
    } else {
      const item = overrides.feEachItem;
      const keyValue = item.id !== void 0 ? String(item.id) : "__KEY__";
      feEachItem = makeEachItem2(keyValue, overrides.feEachItem, overrides.index ?? 0);
    }
  }
  const ctx = makeChangeContext({
    el: overrides?.el,
    doc: overrides?.doc,
    win: overrides?.win,
    feEachItem,
    beArgs: overrides?.beArgs
  });
  listener(ctx);
  return ctx;
}

// src/testing/invokeMountListener.ts
function invokeMountListener(listener, overrides) {
  let feEachItem = void 0;
  if (overrides?.feEachItem !== void 0) {
    if (typeof overrides.feEachItem === "function") {
      feEachItem = overrides.feEachItem;
    } else {
      const item = overrides.feEachItem;
      const keyValue = item.id !== void 0 ? String(item.id) : "__KEY__";
      feEachItem = makeEachItem2(keyValue, overrides.feEachItem, overrides.index ?? 0);
    }
  }
  const ctx = makeMountContext({
    el: overrides?.el,
    doc: overrides?.doc,
    win: overrides?.win,
    feEachItem,
    beArgs: overrides?.beArgs
  });
  listener(ctx);
  return ctx;
}

// src/testing/getSetSignal.ts
function getSetSignal(el, id) {
  const raw = el.getAttribute(`data-state-set-${id}`);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

// src/fe/scheduler/resetScheduler.ts
function resetScheduler() {
  state.pendingComputeds.clear();
  state.isFlushing = false;
  if (state.settledResolvers.length > 0) {
    const resolvers = state.settledResolvers;
    state.settledResolvers = [];
    for (const r of resolvers) r();
  }
}

// src/testing/resetTestState.ts
function resetTestState() {
  clearRegistry();
  signalsByKey.clear();
  resetStorageSync();
  resetScheduler();
  resetBatch();
  try {
    flushPersistWrites();
  } catch {
  }
  try {
    localStorage.clear();
  } catch {
  }
  try {
    sessionStorage.clear();
  } catch {
  }
}

// src/testing/flush.ts
async function flush() {
  await domSettled();
  await Promise.resolve();
}

// src/testing/renderToDom.ts
import { render } from "hono/jsx/dom";
function renderToDom(component) {
  const root = document.createElement("div");
  document.body.appendChild(root);
  render(component, root);
  wireTree(root);
  return {
    root,
    cleanup: () => {
      for (const wrapper of root.querySelectorAll("[data-state-each]")) {
        getEachState(wrapper)?.cleanup?.();
      }
      for (const el of root.querySelectorAll("[data-state-on-change]")) {
        const unsubs = el.__changeListenerUnsubs;
        if (Array.isArray(unsubs)) for (const u of unsubs) u();
      }
      root.remove();
    }
  };
}

// src/testing/makeDoc.ts
import { vi } from "vitest";
function makeDoc(overrides) {
  const doc = {
    title: overrides?.title ?? "",
    body: overrides?.body ?? {},
    documentElement: overrides?.documentElement ?? {},
    querySelector: overrides?.querySelector ?? vi.fn(() => null),
    querySelectorAll: overrides?.querySelectorAll ?? vi.fn(() => []),
    createElement: overrides?.createElement ?? vi.fn((tag) => ({ tagName: tag.toUpperCase() }))
  };
  return doc;
}

// src/testing/makeWin.ts
import { vi as vi2 } from "vitest";
function makeWin(overrides) {
  const win = {
    location: overrides?.location ?? { href: "http://localhost/" },
    scrollTo: overrides?.scrollTo ?? vi2.fn(),
    scrollY: overrides?.scrollY ?? 0,
    innerWidth: overrides?.innerWidth ?? 1024,
    innerHeight: overrides?.innerHeight ?? 768,
    localStorage: overrides?.localStorage ?? {
      getItem: vi2.fn(() => null),
      setItem: vi2.fn(),
      removeItem: vi2.fn()
    },
    addEventListener: overrides?.addEventListener ?? vi2.fn(),
    removeEventListener: overrides?.removeEventListener ?? vi2.fn()
  };
  return win;
}

// src/testing/makeClickContext.ts
import { vi as vi3 } from "vitest";
function makeClickContext(overrides) {
  const el = overrides?.el ?? { tagName: "BUTTON", nodeType: 1 };
  const preventDefault = vi3.fn();
  const stopPropagation = vi3.fn();
  const event = makeEvent("click", {
    preventDefault,
    stopPropagation,
    target: el,
    currentTarget: el
  });
  const doc = overrides?.doc ?? makeDoc();
  const win = overrides?.win ?? makeWin();
  const ctx = {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el,
    event,
    feEachItem: overrides?.feEachItem,
    beArgs: overrides?.beArgs ?? {},
    __isEventContext: true
  };
  return { ctx, event, preventDefault, stopPropagation };
}

// src/testing/makeInputContext.ts
import { vi as vi4 } from "vitest";
function makeInputContext(value, overrides) {
  const input = overrides?.el ?? { tagName: "INPUT", nodeType: 1, value };
  input.value = value;
  const preventDefault = vi4.fn();
  const event = makeEvent("input", {
    preventDefault,
    target: input,
    currentTarget: input
  });
  const doc = overrides?.doc ?? makeDoc();
  const win = overrides?.win ?? makeWin();
  const ctx = {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el: input,
    event,
    feEachItem: overrides?.feEachItem,
    beArgs: overrides?.beArgs ?? {},
    __isEventContext: true
  };
  return { ctx, event, input, preventDefault };
}

// src/testing/makeSubmitContext.ts
import { vi as vi5 } from "vitest";
function makeSubmitContext(overrides) {
  const el = overrides?.el ?? { tagName: "FORM", nodeType: 1 };
  const preventDefault = vi5.fn();
  const event = makeEvent("submit", {
    preventDefault,
    target: el,
    currentTarget: el
  });
  const doc = overrides?.doc ?? makeDoc();
  const win = overrides?.win ?? makeWin();
  const ctx = {
    doc,
    win,
    html: doc.documentElement,
    body: doc.body,
    el,
    event,
    feEachItem: overrides?.feEachItem,
    beArgs: overrides?.beArgs ?? {},
    __isEventContext: true
  };
  return { ctx, event, preventDefault };
}
export {
  flush,
  getEachConfig,
  getEachTemplate,
  getModel,
  getOnChange,
  getOnEvent,
  getOnMount,
  getSetAttribute,
  getSetHtml,
  getSetSignal,
  getSetText,
  getStateAttrs,
  invokeChangeListener,
  invokeListener,
  invokeMountListener,
  makeChangeContext,
  makeClickContext,
  makeDoc,
  makeEvent,
  makeEventContext,
  makeInputContext,
  makeMountContext,
  makeSubmitContext,
  makeWin,
  renderToDom,
  resetTestState
};
