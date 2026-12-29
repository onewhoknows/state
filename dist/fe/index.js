import {
  SUBSCRIBERS,
  batch,
  batchDepth,
  deferNotify,
  domSettled,
  flushScheduler,
  flushing,
  getEachState,
  getSubscribers,
  makeDomContext,
  startStorageSync,
  state,
  wireOnChange,
  wireTree,
  writePersist
} from "../chunk-WJZF3ISV.js";
import "../chunk-O5IV23JC.js";
import {
  lookup,
  register,
  removePersistSignal,
  signalsByKey,
  unregister
} from "../chunk-FBLS2P3W.js";

// src/fe/persist/readPersist.ts
function readPersist(info) {
  try {
    const storage = info.type === "localStorage" ? globalThis.localStorage : globalThis.sessionStorage;
    if (!storage) return void 0;
    const raw = storage.getItem(info.key);
    if (raw === null) return void 0;
    return JSON.parse(raw);
  } catch {
    return void 0;
  }
}

// src/fe/persist/createPersist.ts
function createPersist(config) {
  if ("localStorage" in config) {
    return { type: "localStorage", key: config.localStorage };
  }
  return { type: "sessionStorage", key: config.sessionStorage };
}

// src/fe/persist/registerPersistKey.ts
function registerPersistKey(key, signal2, initial) {
  let arr2 = signalsByKey.get(key);
  if (!arr2) {
    arr2 = [];
    signalsByKey.set(key, arr2);
  }
  arr2.push({ signal: signal2, initial });
}

// src/fe/tracking.ts
var currentTracker = null;
function track(source) {
  if (currentTracker !== null) {
    currentTracker.add(source);
  }
}
function withTracking(fn, tracker) {
  const prev = currentTracker;
  currentTracker = tracker;
  try {
    return fn();
  } finally {
    currentTracker = prev;
  }
}

// src/fe/arr/get.ts
function get(state2) {
  return () => {
    if (state2.signalRef.current) track(state2.signalRef.current);
    return state2.items;
  };
}

// src/fe/arr/at.ts
function at(state2) {
  return (index) => {
    if (state2.signalRef.current) track(state2.signalRef.current);
    return state2.items[index];
  };
}

// src/fe/arr/find.ts
function find(state2) {
  return (predicate) => {
    if (state2.signalRef.current) track(state2.signalRef.current);
    return state2.items.find(predicate);
  };
}

// src/fe/arr/findIndex.ts
function findIndex(state2) {
  return (predicate) => {
    if (state2.signalRef.current) track(state2.signalRef.current);
    return state2.items.findIndex(predicate);
  };
}

// src/fe/arr/length.ts
function length(state2) {
  return () => {
    if (state2.signalRef.current) track(state2.signalRef.current);
    return state2.items.length;
  };
}

// src/fe/arr/push.ts
function push(state2) {
  return (...newItems) => {
    if (newItems.length === 0) return;
    const baseIndex = state2.items.length;
    state2.items.push(...newItems);
    state2.persistWrite();
    for (let i = 0; i < newItems.length; i++) {
      state2.emit({ kind: "add", index: baseIndex + i, item: newItems[i] });
    }
  };
}

// src/fe/arr/pop.ts
function pop(state2) {
  return () => {
    if (state2.items.length === 0) return void 0;
    const item = state2.items.pop();
    state2.persistWrite();
    state2.emit({ kind: "remove", index: state2.items.length });
    return item;
  };
}

// src/fe/arr/updateAt.ts
function updateAt(state2) {
  return (index, fn) => {
    if (index < 0 || index >= state2.items.length) return;
    const current = state2.items[index];
    const next = fn(current);
    if (Object.is(next, current)) return;
    state2.items[index] = next;
    state2.persistWrite();
    state2.emit({ kind: "update", index, item: next });
  };
}

// src/fe/arr/unshift.ts
function unshift(state2) {
  return (...newItems) => {
    if (newItems.length === 0) return;
    state2.items.unshift(...newItems);
    state2.persistWrite();
    for (let i = 0; i < newItems.length; i++) {
      state2.emit({ kind: "add", index: i, item: newItems[i] });
    }
  };
}

// src/fe/arr/shift.ts
function shift(state2) {
  return () => {
    if (state2.items.length === 0) return void 0;
    const item = state2.items.shift();
    state2.persistWrite();
    state2.emit({ kind: "remove", index: 0 });
    return item;
  };
}

// src/fe/arr/insertAt.ts
function insertAt(state2) {
  return (index, item) => {
    if (index < 0 || index > state2.items.length) return;
    state2.items.splice(index, 0, item);
    state2.persistWrite();
    state2.emit({ kind: "add", index, item });
  };
}

// src/fe/arr/removeAt.ts
function removeAt(state2) {
  return (index) => {
    if (index < 0 || index >= state2.items.length) return;
    state2.items.splice(index, 1);
    state2.persistWrite();
    state2.emit({ kind: "remove", index });
  };
}

// src/fe/arr/removeWhere.ts
function removeWhere(state2) {
  return (predicate) => {
    const toRemove = [];
    for (let i = 0; i < state2.items.length; i++) {
      if (predicate(state2.items[i])) toRemove.push(i);
    }
    if (toRemove.length === 0) return;
    for (let i = toRemove.length - 1; i >= 0; i--) {
      const idx = toRemove[i];
      state2.items.splice(idx, 1);
      state2.persistWrite();
      state2.emit({ kind: "remove", index: idx });
    }
  };
}

// src/fe/arr/upsert.ts
function upsert(state2) {
  return (keyFn, item) => {
    const itemKey = keyFn(item);
    for (let i = 0; i < state2.items.length; i++) {
      if (keyFn(state2.items[i]) === itemKey) {
        if (Object.is(state2.items[i], item)) return;
        state2.items[i] = item;
        state2.persistWrite();
        state2.emit({ kind: "update", index: i, item });
        return;
      }
    }
    const index = state2.items.length;
    state2.items.push(item);
    state2.persistWrite();
    state2.emit({ kind: "add", index, item });
  };
}

// src/fe/arr/move.ts
function move(state2) {
  return (from, to) => {
    if (from < 0 || from >= state2.items.length) return;
    if (to < 0 || to >= state2.items.length) return;
    if (from === to) return;
    const [item] = state2.items.splice(from, 1);
    state2.items.splice(to, 0, item);
    state2.persistWrite();
    state2.emit({ kind: "move", from, to });
  };
}

// src/fe/arr/set.ts
function set(state2) {
  return (newList) => {
    if (Object.is(newList, state2.items)) return;
    state2.items.length = 0;
    state2.items.push(...newList);
    state2.persistWrite();
    state2.emit({ kind: "set", list: [...state2.items] });
  };
}

// src/fe/arr/moveUp.ts
function moveUp(state2) {
  const moveFn = move(state2);
  return (subject, by = 1) => {
    const from = toIndex(subject);
    const to = Math.max(0, from - by);
    moveFn(from, to);
  };
}
function toIndex(subject) {
  return typeof subject === "number" ? subject : subject.__index;
}

// src/fe/arr/moveDown.ts
function moveDown(state2) {
  const moveFn = move(state2);
  return (subject, by = 1) => {
    const from = toIndex2(subject);
    const to = Math.min(state2.items.length - 1, from + by);
    moveFn(from, to);
  };
}
function toIndex2(subject) {
  return typeof subject === "number" ? subject : subject.__index;
}

// src/fe/arr/subscribe.ts
function subscribe(state2) {
  return (fn) => {
    state2.listSubscribers.add(fn);
    fn(state2.items);
    return () => {
      state2.listSubscribers.delete(fn);
    };
  };
}

// src/fe/arr/subscribeDelta.ts
function subscribeDelta(state2) {
  return (fn) => {
    state2.deltaSubscribers.add(fn);
    return () => {
      state2.deltaSubscribers.delete(fn);
    };
  };
}

// src/fe/arr/untrack.ts
function untrack(state2) {
  return () => state2.items;
}

// src/fe/subscribers/attachSubscribers.ts
function attachSubscribers(source, subscribers) {
  SUBSCRIBERS.set(source, subscribers);
}

// src/fe/subscribers/deltaSubscribersMap.ts
var DELTA_SUBSCRIBERS = /* @__PURE__ */ new WeakMap();
var EMPTY_DELTA_SET = /* @__PURE__ */ new Set();

// src/fe/subscribers/attachDeltaSubscribers.ts
function attachDeltaSubscribers(source, set3) {
  DELTA_SUBSCRIBERS.set(source, set3);
}

// src/fe/arr/arr.ts
function arr(initial, options) {
  const items = [...initial];
  const listSubscribers = /* @__PURE__ */ new Set();
  const deltaSubscribers = /* @__PURE__ */ new Set();
  const persist = options ? createPersist(options) : void 0;
  if (persist) {
    const stored = readPersist(persist);
    if (Array.isArray(stored)) {
      items.length = 0;
      items.push(...stored);
    }
  }
  const persistWrite = persist ? () => writePersist(persist, items) : () => {
  };
  const emit = (delta) => {
    for (const sub of Array.from(deltaSubscribers)) sub(delta);
    for (const sub of Array.from(listSubscribers)) sub(items);
    flushScheduler();
  };
  const state2 = {
    items,
    listSubscribers,
    deltaSubscribers,
    persistWrite,
    emit,
    signalRef: { current: void 0 }
  };
  const s = {
    __kind: "array",
    get: get(state2),
    at: at(state2),
    find: find(state2),
    findIndex: findIndex(state2),
    length: length(state2),
    push: push(state2),
    pop: pop(state2),
    updateAt: updateAt(state2),
    unshift: unshift(state2),
    shift: shift(state2),
    insertAt: insertAt(state2),
    removeAt: removeAt(state2),
    removeWhere: removeWhere(state2),
    upsert: upsert(state2),
    move: move(state2),
    moveUp: moveUp(state2),
    moveDown: moveDown(state2),
    set: set(state2),
    subscribe: subscribe(state2),
    subscribeDelta: subscribeDelta(state2),
    untrack: untrack(state2)
  };
  state2.signalRef.current = s;
  attachSubscribers(s, listSubscribers);
  attachDeltaSubscribers(s, deltaSubscribers);
  if (persist) registerPersistKey(persist.key, s, initial);
  return s;
}

// src/fe/scheduler/hasPendingComputeds.ts
function hasPendingComputeds() {
  return state.pendingComputeds.size > 0;
}

// src/fe/signal.ts
function signal(initial, options) {
  let value = initial;
  const subscribers = [];
  const pendingRemovals = /* @__PURE__ */ new Set();
  let firing = 0;
  const persist = options ? createPersist(options) : void 0;
  if (persist) {
    const stored = readPersist(persist);
    if (stored !== void 0) value = stored;
  }
  const s = {
    __kind: "signal",
    // Inlined `track(s)` — track was a single null-check + add. Removes
    // a function call per get(). `currentTracker` is a live binding so
    // reads observe the latest value pushed by withTracking().
    get: () => {
      if (currentTracker !== null) currentTracker.add(s);
      return value;
    },
    set: (newValue) => {
      if (Object.is(newValue, value)) return;
      value = newValue;
      if (persist) writePersist(persist, value);
      if (batchDepth > 0 || flushing) {
        deferNotify(s);
        return;
      }
      firing++;
      try {
        const len = subscribers.length;
        for (let i = 0; i < len; i++) {
          subscribers[i](value);
        }
      } finally {
        firing--;
        if (firing === 0 && pendingRemovals.size > 0) {
          for (let i = subscribers.length - 1; i >= 0; i--) {
            if (pendingRemovals.has(subscribers[i])) {
              subscribers.splice(i, 1);
            }
          }
          pendingRemovals.clear();
        }
      }
      if (hasPendingComputeds()) flushScheduler();
    },
    update: (fn) => {
      const ctx = { ...makeDomContext(), value, __isUpdateContext: true };
      s.set(fn(ctx));
    },
    subscribe: (fn) => {
      pendingRemovals.delete(fn);
      if (subscribers.indexOf(fn) === -1) {
        subscribers.push(fn);
      }
      fn(value);
      return () => {
        if (firing > 0) {
          pendingRemovals.add(fn);
        } else {
          const i = subscribers.indexOf(fn);
          if (i !== -1) subscribers.splice(i, 1);
        }
      };
    },
    untrack: () => value
  };
  attachSubscribers(s, subscribers);
  if (persist) {
    registerPersistKey(persist.key, s, initial);
  }
  return s;
}

// src/fe/bool/bool.ts
function bool(initial = false, options) {
  const sig = signal(initial, options);
  return {
    ...sig,
    flip: () => sig.set(!sig.get())
  };
}

// src/fe/changeListener.ts
function changeListener(fn) {
  let isSetup = false;
  const wrapped = (ctx) => {
    if (isSetup) {
      fn(ctx);
      return [];
    }
    isSetup = true;
    const tracked = /* @__PURE__ */ new Set();
    withTracking(() => fn(ctx), tracked);
    const unsubs = [];
    for (const dep of tracked) {
      let isInitial = true;
      const unsub = dep.subscribe(() => {
        if (isInitial) {
          isInitial = false;
          return;
        }
        const domCtx = makeDomContext(ctx.el);
        fn({
          ...domCtx,
          feEachItem: ctx.feEachItem,
          beArgs: ctx.beArgs,
          el: ctx.el,
          __isChangeContext: true
        });
      });
      unsubs.push(unsub);
    }
    return unsubs;
  };
  return Object.assign(wrapped, { __kind: "action" });
}

// src/fe/scheduler/scheduleRecompute.ts
function scheduleRecompute(c) {
  state.pendingComputeds.add(c);
}

// src/fe/computed.ts
function computed(fn) {
  let value;
  let cached = false;
  let depth = 1;
  const deps = [];
  const depUnsubs = [];
  const subscribers = /* @__PURE__ */ new Set();
  let cRef = null;
  const disposeDeps = () => {
    for (const unsub of depUnsubs) unsub();
    depUnsubs.length = 0;
    deps.length = 0;
    cached = false;
  };
  const recompute = () => {
    if (cached) return;
    const tracked = /* @__PURE__ */ new Set();
    const ctx = makeDomContext();
    value = withTracking(() => fn(ctx), tracked);
    if (deps.length === 0) {
      let maxDepDepth = 0;
      for (const dep of tracked) {
        const depDepth = dep.__kind === "signal" || dep.__kind === "array" || dep.__kind === "object" || dep.__kind === "propSignal" ? 0 : dep._depth;
        if (depDepth > maxDepDepth) maxDepDepth = depDepth;
      }
      depth = maxDepDepth + 1;
      const derefed = cRef?.deref();
      if (derefed) derefed._depth = depth;
      for (const dep of tracked) {
        deps.push(dep);
        let isInitial = true;
        let unsubSelf = null;
        const cb = ((_v) => {
          if (isInitial) {
            isInitial = false;
            return;
          }
          const c2 = cRef?.deref();
          if (!c2) {
            unsubSelf?.();
            return;
          }
          scheduleRecompute(c2);
        });
        cb.__isDepCallback = true;
        unsubSelf = dep.subscribe(cb);
        depUnsubs.push(unsubSelf);
      }
    }
    cached = true;
  };
  const c = {
    __kind: "computed",
    get: () => {
      if (!cached) recompute();
      if (currentTracker !== null) currentTracker.add(c);
      return value;
    },
    subscribe: (fn2) => {
      subscribers.add(fn2);
      fn2(c.get());
      return () => {
        subscribers.delete(fn2);
        if (subscribers.size === 0) {
          disposeDeps();
        }
      };
    },
    untrack: () => {
      recompute();
      return value;
    }
  };
  Object.assign(c, {
    _depth: depth,
    _peekValue: () => value,
    _forceRecompute: () => {
      cached = false;
      recompute();
    }
  });
  cRef = new WeakRef(c);
  attachSubscribers(c, subscribers);
  return c;
}

// src/fe/createSignals.ts
function createSignals(factory, options) {
  const result = factory();
  if (options?.id) {
    const prefix = options.id;
    for (const [key, val] of Object.entries(result)) {
      if (val && (typeof val === "object" || typeof val === "function") && "__kind" in val) {
        Object.assign(val, { __id: `${prefix}.${key}` });
      }
    }
    register(result);
  }
  return {
    ...result,
    dispose: () => {
      for (const val of Object.values(result)) {
        if (val && (typeof val === "object" || typeof val === "function") && "__kind" in val) {
          const kind = val.__kind;
          if (kind === "signal" || kind === "computed" || kind === "object") {
            const subs = getSubscribers(val);
            if (Array.isArray(subs)) {
              ;
              subs.length = 0;
            } else {
              ;
              subs.clear();
            }
          }
        }
      }
    }
  };
}

// src/fe/eventListener.ts
function eventListener(fn) {
  return Object.assign(fn, { __kind: "action" });
}

// src/fe/mountListener.ts
function mountListener(fn) {
  return Object.assign(fn, { __kind: "action" });
}

// src/fe/num/num.ts
function num(initial = 0, options) {
  const sig = signal(initial, options);
  return {
    ...sig,
    add: (by = 1) => sig.set(sig.get() + by),
    sub: (by = 1) => sig.set(sig.get() - by),
    clamp: (min, max) => sig.set(Math.max(min, Math.min(max, sig.get())))
  };
}

// src/fe/obj/get.ts
function get2(state2) {
  return () => {
    if (state2.signalRef.current) track(state2.signalRef.current);
    return state2.obj;
  };
}

// src/fe/obj/writeProp.ts
function writeProp(state2, key, value) {
  if (Object.is(state2.obj[key], value)) return;
  state2.obj[key] = value;
  state2.persistWrite();
  state2.emit({ kind: "prop", key, value });
}

// src/fe/obj/setProp.ts
function setProp(state2) {
  return (key, value) => {
    writeProp(state2, key, value);
  };
}

// src/fe/obj/assign.ts
function assign(state2) {
  return (partial) => {
    const changedKeys = [];
    for (const key of Object.keys(partial)) {
      const next = partial[key];
      if (!Object.is(state2.obj[key], next)) {
        state2.obj[key] = next;
        changedKeys.push(key);
      }
    }
    if (changedKeys.length === 0) return;
    state2.persistWrite();
    for (const key of changedKeys) {
      state2.emit({ kind: "prop", key, value: state2.obj[key] });
    }
  };
}

// src/fe/obj/assignWith.ts
function assignWith(state2) {
  return (fn) => {
    assign(state2)(fn(state2.obj));
  };
}

// src/fe/obj/set.ts
function set2(state2) {
  return (newObj) => {
    if (Object.is(newObj, state2.obj)) return;
    const obj2 = state2.obj;
    for (const key of Object.keys(obj2)) {
      if (!Object.prototype.hasOwnProperty.call(newObj, key)) {
        delete obj2[key];
      }
    }
    for (const key of Object.keys(newObj)) {
      obj2[key] = newObj[key];
    }
    state2.persistWrite();
    state2.emit({ kind: "set", obj: obj2 });
  };
}

// src/fe/obj/subscribe.ts
function subscribe2(state2) {
  return (fn) => {
    state2.objSubscribers.add(fn);
    fn(state2.obj);
    return () => {
      state2.objSubscribers.delete(fn);
    };
  };
}

// src/fe/obj/subscribeDelta.ts
function subscribeDelta2(state2) {
  return (fn) => {
    state2.deltaSubscribers.add(fn);
    return () => {
      state2.deltaSubscribers.delete(fn);
    };
  };
}

// src/fe/obj/prop.ts
function prop(state2) {
  return (key) => {
    const cached = state2.propSignals.get(key);
    if (cached) return cached;
    const propSignal = {
      __kind: "propSignal",
      get __id() {
        const baseId = state2.signalRef.current?.__id ?? "";
        return `${baseId}.${String(key)}`;
      },
      get: () => {
        track(propSignal);
        return state2.obj[key];
      },
      set: (value) => {
        writeProp(state2, key, value);
      },
      subscribe: (fn) => {
        let subs = state2.propSubscribers.get(key);
        if (!subs) {
          subs = /* @__PURE__ */ new Set();
          state2.propSubscribers.set(key, subs);
        }
        subs.add(fn);
        fn(state2.obj[key]);
        return () => {
          subs.delete(fn);
        };
      },
      untrack: () => state2.obj[key]
    };
    state2.propSignals.set(key, propSignal);
    return propSignal;
  };
}

// src/fe/obj/untrack.ts
function untrack2(state2) {
  return () => state2.obj;
}

// src/fe/obj/obj.ts
function obj(initial, options) {
  const data = { ...initial };
  const objSubscribers = /* @__PURE__ */ new Set();
  const deltaSubscribers = /* @__PURE__ */ new Set();
  const propSubscribers = /* @__PURE__ */ new Map();
  const propSignals = /* @__PURE__ */ new Map();
  const persist = options ? createPersist(options) : void 0;
  if (persist) {
    const stored = readPersist(persist);
    if (stored && typeof stored === "object") {
      Object.assign(data, stored);
    }
  }
  const persistWrite = persist ? () => writePersist(persist, data) : () => {
  };
  const emit = (delta) => {
    if (delta.kind === "prop") {
      const subs = propSubscribers.get(delta.key);
      if (subs) for (const sub of Array.from(subs)) sub(delta.value);
    } else {
      for (const [key, subs] of Array.from(propSubscribers)) {
        const value = data[key];
        for (const sub of Array.from(subs)) sub(value);
      }
    }
    for (const sub of Array.from(deltaSubscribers)) sub(delta);
    for (const sub of Array.from(objSubscribers)) sub(data);
    flushScheduler();
  };
  const state2 = {
    obj: data,
    objSubscribers,
    deltaSubscribers,
    propSubscribers,
    propSignals,
    persistWrite,
    emit,
    signalRef: { current: void 0 }
  };
  const s = {
    __kind: "object",
    get: get2(state2),
    setProp: setProp(state2),
    assign: assign(state2),
    assignWith: assignWith(state2),
    set: set2(state2),
    subscribe: subscribe2(state2),
    subscribeDelta: subscribeDelta2(state2),
    prop: prop(state2),
    untrack: untrack2(state2)
  };
  state2.signalRef.current = s;
  attachSubscribers(s, objSubscribers);
  attachDeltaSubscribers(s, deltaSubscribers);
  if (persist) registerPersistKey(persist.key, s, initial);
  return s;
}

// src/runtime/rewireChangeListeners.ts
function rewireChangeListeners() {
  if (typeof document === "undefined") return;
  for (const el of document.querySelectorAll("[data-state-on-change]")) {
    const unsubs = el.__changeListenerUnsubs;
    if (unsubs && unsubs.length > 0) {
      for (const unsub of unsubs) unsub();
    }
    ;
    el.__changeListenerUnsubs = [];
    el.removeAttribute("data-state-on-change-wired");
    wireOnChange(el);
  }
}

// src/runtime/runOnDemand.ts
function runOnDemand(root = document) {
  wireTree(root);
}

// src/runtime/hydrate.ts
var STATE_SCRIPT_ID = "onewhoknows-state";
function hydrate() {
  const script = document.getElementById(STATE_SCRIPT_ID);
  if (!script || !script.textContent) return;
  let data;
  try {
    data = JSON.parse(script.textContent);
  } catch {
    console.error(`@onewhoknows/state: failed to parse #${STATE_SCRIPT_ID}`);
    return;
  }
  for (const [id, value] of Object.entries(data)) {
    const source = lookup(id);
    if (!source) continue;
    if (source.__kind === "signal") {
      source.set(value);
    } else if (source.__kind === "array") {
      source.set(value);
    } else if (source.__kind === "object") {
      source.set(value);
    }
  }
}

// src/runtime/runOnPageLoad.ts
var hmrObserver = null;
async function runOnPageLoad() {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    await new Promise((resolve) => {
      document.addEventListener("DOMContentLoaded", () => resolve(), { once: true });
    });
  }
  hydrate();
  wireTree(document);
  startStorageSync();
  installHmrRewire();
}
function stateIsInSync(wrapper) {
  const state2 = getEachState(wrapper);
  if (!state2) return true;
  for (const record of state2.records.values()) {
    for (const el of record.elements) {
      if (!wrapper.contains(el)) return false;
    }
  }
  return true;
}
function installHmrRewire(hot = import.meta.hot) {
  if (!hot) return;
  if (hmrObserver) return;
  if (typeof MutationObserver === "undefined") return;
  if (typeof document === "undefined" || !document.body) return;
  hmrObserver = new MutationObserver((mutations) => {
    const toRewire = /* @__PURE__ */ new Set();
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) wireTree(node);
      }
      if (m.removedNodes.length > 0) {
        let ancestor = m.target;
        while (ancestor && !ancestor.hasAttribute("data-state-each")) {
          ancestor = ancestor.parentElement;
        }
        if (ancestor && ancestor.hasAttribute("data-state-wired")) {
          if (!stateIsInSync(ancestor)) {
            toRewire.add(ancestor);
          }
        }
      }
    }
    for (const el of toRewire) {
      el.removeAttribute("data-state-wired");
      wireTree(el);
    }
  });
  hmrObserver.observe(document.body, { childList: true, subtree: true });
}

// src/fe/str/str.ts
function str(initial = "", options) {
  const sig = signal(initial, options);
  return {
    ...sig,
    append: (s) => sig.set(sig.get() + s),
    prepend: (s) => sig.set(s + sig.get()),
    trim: () => sig.set(sig.get().trim()),
    clear: () => sig.set("")
  };
}

// src/fe/subscribers/getDeltaSubscribers.ts
function getDeltaSubscribers(source) {
  return DELTA_SUBSCRIBERS.get(source) ?? EMPTY_DELTA_SET;
}

// src/runtime/transferSignals/transferObj.ts
function transferObj(oldObj, newObj) {
  newObj.set({ ...oldObj.get() });
  for (const sub of getSubscribers(oldObj)) {
    newObj.subscribe(sub);
  }
  for (const sub of getDeltaSubscribers(oldObj)) {
    newObj.subscribeDelta(sub);
  }
  removePersistSignal(oldObj);
}

// src/runtime/transferSignals/sortKeysByKind.ts
function kindOrder(v) {
  const kind = v?.__kind;
  if (kind === "signal") return 0;
  if (kind === "object") return 0;
  if (kind === "computed") return 1;
  if (kind === "array") return 2;
  return 3;
}
function sortKeysByKind(keys, proxy) {
  return [...keys].sort((a, b) => kindOrder(proxy[a]) - kindOrder(proxy[b]));
}

// src/runtime/transferSignals/transferSignal.ts
function transferSignal(oldSig, newSig) {
  newSig.set(oldSig.get());
  for (const sub of getSubscribers(oldSig)) {
    newSig.subscribe(sub);
  }
  removePersistSignal(oldSig);
}

// src/runtime/transferSignals/transferComputed.ts
function transferComputed(oldComp, newComp) {
  for (const sub of getSubscribers(oldComp)) {
    newComp.subscribe(sub);
  }
}

// src/runtime/transferSignals/transferArray.ts
function transferArray(oldArr, newArr) {
  newArr.set([...oldArr.get()]);
  for (const sub of getSubscribers(oldArr)) {
    newArr.subscribe(sub);
  }
  for (const sub of getDeltaSubscribers(oldArr)) {
    newArr.subscribeDelta(sub);
  }
  removePersistSignal(oldArr);
}

// src/runtime/transferSignals/handleRemovedKey.ts
function handleRemovedKey(oldVal) {
  if (oldVal?.__id) unregister(oldVal.__id);
  if (oldVal?.__kind === "signal" || oldVal?.__kind === "array" || oldVal?.__kind === "object") {
    removePersistSignal(oldVal);
  }
}

// src/runtime/transferSignals/transferSignals.ts
function transferSignals(oldProxy, newProxy) {
  const keys = sortKeysByKind(Object.keys(oldProxy), oldProxy);
  for (const key of keys) {
    const oldVal = oldProxy[key];
    const newVal = newProxy[key];
    if (!newVal) {
      handleRemovedKey(oldVal);
      continue;
    }
    if (!oldVal) continue;
    if (oldVal.__kind === "signal" && newVal.__kind === "signal") {
      transferSignal(oldVal, newVal);
    } else if (oldVal.__kind === "computed" && newVal.__kind === "computed") {
      transferComputed(oldVal, newVal);
    } else if (oldVal.__kind === "array" && newVal.__kind === "array") {
      transferArray(oldVal, newVal);
    } else if (oldVal.__kind === "object" && newVal.__kind === "object") {
      transferObj(
        oldVal,
        newVal
      );
    }
  }
}
export {
  arr,
  batch,
  bool,
  changeListener,
  computed,
  createSignals,
  domSettled,
  eventListener,
  mountListener,
  num,
  obj,
  register,
  rewireChangeListeners,
  runOnDemand,
  runOnPageLoad,
  str,
  transferSignals,
  unregister
};
