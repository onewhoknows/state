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
} from "../chunk-QP37XI57.js";
import "../chunk-O5IV23JC.js";
import {
  lookup,
  register,
  removePersistSignal,
  signalsByKey,
  unregister
} from "../chunk-FBLS2P3W.js";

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

// src/fe/arr/at.ts
function at(state3) {
  return (index) => {
    if (state3.signalRef.current) track(state3.signalRef.current);
    return state3.items[index];
  };
}

// src/fe/arr/set.ts
function set(state3) {
  return (newList) => {
    if (Object.is(newList, state3.items)) return;
    state3.items.length = 0;
    state3.items.push(...newList);
    state3.persistWrite();
    state3.emit({ kind: "set", list: [...state3.items] });
  };
}

// src/fe/arr/pop.ts
function pop(state3) {
  return () => {
    if (state3.items.length === 0) return void 0;
    const item = state3.items.pop();
    state3.persistWrite();
    state3.emit({ kind: "remove", index: state3.items.length });
    return item;
  };
}

// src/fe/arr/get.ts
function get(state3) {
  return () => {
    if (state3.signalRef.current) track(state3.signalRef.current);
    return state3.items;
  };
}

// src/fe/arr/find.ts
function find(state3) {
  return (predicate) => {
    if (state3.signalRef.current) track(state3.signalRef.current);
    return state3.items.find(predicate);
  };
}

// src/fe/arr/push.ts
function push(state3) {
  return (...newItems) => {
    if (newItems.length === 0) return;
    const baseIndex = state3.items.length;
    state3.items.push(...newItems);
    state3.persistWrite();
    for (let i = 0; i < newItems.length; i++) {
      state3.emit({ kind: "add", index: baseIndex + i, item: newItems[i] });
    }
  };
}

// src/fe/arr/move.ts
function move(state3) {
  return (from, to) => {
    if (from < 0 || from >= state3.items.length) return;
    if (to < 0 || to >= state3.items.length) return;
    if (from === to) return;
    const [item] = state3.items.splice(from, 1);
    state3.items.splice(to, 0, item);
    state3.persistWrite();
    state3.emit({ kind: "move", from, to });
  };
}

// src/fe/arr/shift.ts
function shift(state3) {
  return () => {
    if (state3.items.length === 0) return void 0;
    const item = state3.items.shift();
    state3.persistWrite();
    state3.emit({ kind: "remove", index: 0 });
    return item;
  };
}

// src/fe/arr/length.ts
function length(state3) {
  return () => {
    if (state3.signalRef.current) track(state3.signalRef.current);
    return state3.items.length;
  };
}

// src/fe/arr/upsert.ts
function upsert(state3) {
  return (keyFn, item) => {
    const itemKey = keyFn(item);
    for (let i = 0; i < state3.items.length; i++) {
      if (keyFn(state3.items[i]) === itemKey) {
        if (Object.is(state3.items[i], item)) return;
        state3.items[i] = item;
        state3.persistWrite();
        state3.emit({ kind: "update", index: i, item });
        return;
      }
    }
    const index = state3.items.length;
    state3.items.push(item);
    state3.persistWrite();
    state3.emit({ kind: "add", index, item });
  };
}

// src/fe/arr/moveUp.ts
function moveUp(state3) {
  const moveFn = move(state3);
  return (subject, by = 1) => {
    const from = toIndex(subject);
    const to = Math.max(0, from - by);
    moveFn(from, to);
  };
}
function toIndex(subject) {
  return typeof subject === "number" ? subject : subject.__index;
}

// src/fe/arr/unshift.ts
function unshift(state3) {
  return (...newItems) => {
    if (newItems.length === 0) return;
    state3.items.unshift(...newItems);
    state3.persistWrite();
    for (let i = 0; i < newItems.length; i++) {
      state3.emit({ kind: "add", index: i, item: newItems[i] });
    }
  };
}

// src/fe/arr/untrack.ts
function untrack(state3) {
  return () => state3.items;
}

// src/fe/arr/updateAt.ts
function updateAt(state3) {
  return (index, fn) => {
    if (index < 0 || index >= state3.items.length) return;
    const current = state3.items[index];
    const next = fn(current);
    if (Object.is(next, current)) return;
    state3.items[index] = next;
    state3.persistWrite();
    state3.emit({ kind: "update", index, item: next });
  };
}

// src/fe/arr/removeAt.ts
function removeAt(state3) {
  return (index) => {
    if (index < 0 || index >= state3.items.length) return;
    state3.items.splice(index, 1);
    state3.persistWrite();
    state3.emit({ kind: "remove", index });
  };
}

// src/fe/arr/insertAt.ts
function insertAt(state3) {
  return (index, item) => {
    if (index < 0 || index > state3.items.length) return;
    state3.items.splice(index, 0, item);
    state3.persistWrite();
    state3.emit({ kind: "add", index, item });
  };
}

// src/fe/arr/moveDown.ts
function moveDown(state3) {
  const moveFn = move(state3);
  return (subject, by = 1) => {
    const from = toIndex2(subject);
    const to = Math.min(state3.items.length - 1, from + by);
    moveFn(from, to);
  };
}
function toIndex2(subject) {
  return typeof subject === "number" ? subject : subject.__index;
}

// src/fe/arr/findIndex.ts
function findIndex(state3) {
  return (predicate) => {
    if (state3.signalRef.current) track(state3.signalRef.current);
    return state3.items.findIndex(predicate);
  };
}

// src/fe/arr/subscribe.ts
function subscribe(state3) {
  return (fn) => {
    state3.listSubscribers.add(fn);
    fn(state3.items);
    return () => {
      state3.listSubscribers.delete(fn);
    };
  };
}

// src/fe/arr/removeWhere.ts
function removeWhere(state3) {
  return (predicate) => {
    const toRemove = [];
    for (let i = 0; i < state3.items.length; i++) {
      if (predicate(state3.items[i])) toRemove.push(i);
    }
    if (toRemove.length === 0) return;
    for (let i = toRemove.length - 1; i >= 0; i--) {
      const idx = toRemove[i];
      state3.items.splice(idx, 1);
      state3.persistWrite();
      state3.emit({ kind: "remove", index: idx });
    }
  };
}

// src/fe/arr/subscribeDelta.ts
function subscribeDelta(state3) {
  return (fn) => {
    state3.deltaSubscribers.add(fn);
    return () => {
      state3.deltaSubscribers.delete(fn);
    };
  };
}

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

// src/fe/subscribers/attachSubscribers.ts
function attachSubscribers(source, subscribers) {
  SUBSCRIBERS.set(source, subscribers);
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
  const state3 = {
    items,
    listSubscribers,
    deltaSubscribers,
    persistWrite,
    emit,
    signalRef: { current: void 0 }
  };
  const s = {
    __kind: "array",
    get: get(state3),
    at: at(state3),
    find: find(state3),
    findIndex: findIndex(state3),
    length: length(state3),
    push: push(state3),
    pop: pop(state3),
    updateAt: updateAt(state3),
    unshift: unshift(state3),
    shift: shift(state3),
    insertAt: insertAt(state3),
    removeAt: removeAt(state3),
    removeWhere: removeWhere(state3),
    upsert: upsert(state3),
    move: move(state3),
    moveUp: moveUp(state3),
    moveDown: moveDown(state3),
    set: set(state3),
    subscribe: subscribe(state3),
    subscribeDelta: subscribeDelta(state3),
    untrack: untrack(state3)
  };
  state3.signalRef.current = s;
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
function get2(state3) {
  return () => {
    if (state3.signalRef.current) track(state3.signalRef.current);
    return state3.obj;
  };
}

// src/fe/obj/writeProp.ts
function writeProp(state3, key, value) {
  if (Object.is(state3.obj[key], value)) return;
  state3.obj[key] = value;
  state3.persistWrite();
  state3.emit({ kind: "prop", key, value });
}

// src/fe/obj/setProp.ts
function setProp(state3) {
  return (key, value) => {
    writeProp(state3, key, value);
  };
}

// src/fe/obj/assign.ts
function assign(state3) {
  return (partial) => {
    const changedKeys = [];
    for (const key of Object.keys(partial)) {
      const next = partial[key];
      if (!Object.is(state3.obj[key], next)) {
        state3.obj[key] = next;
        changedKeys.push(key);
      }
    }
    if (changedKeys.length === 0) return;
    state3.persistWrite();
    for (const key of changedKeys) {
      state3.emit({ kind: "prop", key, value: state3.obj[key] });
    }
  };
}

// src/fe/obj/assignWith.ts
function assignWith(state3) {
  return (fn) => {
    assign(state3)(fn(state3.obj));
  };
}

// src/fe/obj/set.ts
function set2(state3) {
  return (newObj) => {
    if (Object.is(newObj, state3.obj)) return;
    const obj2 = state3.obj;
    for (const key of Object.keys(obj2)) {
      if (!Object.prototype.hasOwnProperty.call(newObj, key)) {
        delete obj2[key];
      }
    }
    for (const key of Object.keys(newObj)) {
      obj2[key] = newObj[key];
    }
    state3.persistWrite();
    state3.emit({ kind: "set", obj: obj2 });
  };
}

// src/fe/obj/subscribe.ts
function subscribe2(state3) {
  return (fn) => {
    state3.objSubscribers.add(fn);
    fn(state3.obj);
    return () => {
      state3.objSubscribers.delete(fn);
    };
  };
}

// src/fe/obj/subscribeDelta.ts
function subscribeDelta2(state3) {
  return (fn) => {
    state3.deltaSubscribers.add(fn);
    return () => {
      state3.deltaSubscribers.delete(fn);
    };
  };
}

// src/fe/obj/prop.ts
function prop(state3) {
  return (key) => {
    const cached = state3.propSignals.get(key);
    if (cached) return cached;
    const propSignal = {
      __kind: "propSignal",
      get __id() {
        const baseId = state3.signalRef.current?.__id ?? "";
        return `${baseId}.${String(key)}`;
      },
      get: () => {
        track(propSignal);
        return state3.obj[key];
      },
      set: (value) => {
        writeProp(state3, key, value);
      },
      subscribe: (fn) => {
        let subs = state3.propSubscribers.get(key);
        if (!subs) {
          subs = /* @__PURE__ */ new Set();
          state3.propSubscribers.set(key, subs);
        }
        subs.add(fn);
        fn(state3.obj[key]);
        return () => {
          subs.delete(fn);
        };
      },
      untrack: () => state3.obj[key]
    };
    state3.propSignals.set(key, propSignal);
    return propSignal;
  };
}

// src/fe/obj/untrack.ts
function untrack2(state3) {
  return () => state3.obj;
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
  const state3 = {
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
    get: get2(state3),
    setProp: setProp(state3),
    assign: assign(state3),
    assignWith: assignWith(state3),
    set: set2(state3),
    subscribe: subscribe2(state3),
    subscribeDelta: subscribeDelta2(state3),
    prop: prop(state3),
    untrack: untrack2(state3)
  };
  state3.signalRef.current = s;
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

// src/runtime/runOnPageLoad/state.ts
var state2 = {
  hmrObserver: null
};

// src/runtime/runOnPageLoad/stateIsInSync.ts
function stateIsInSync(wrapper) {
  const state3 = getEachState(wrapper);
  if (!state3) return true;
  for (const record of state3.records.values()) {
    for (const el of record.elements) {
      if (!wrapper.contains(el)) return false;
    }
  }
  return true;
}

// src/runtime/runOnPageLoad/isSubscribable.ts
function isSubscribable(s) {
  if (!s || typeof s !== "object") return false;
  const kind = s.__kind;
  return kind === "signal" || kind === "computed" || kind === "propSignal";
}

// src/runtime/runOnPageLoad/reapplyText.ts
function reapplyText(el) {
  const id = el.getAttribute("data-state-text");
  if (!id || id.startsWith("__each-item__")) return;
  const source = lookup(id);
  if (!isSubscribable(source)) return;
  el.textContent = String(source.get());
}

// src/runtime/runOnPageLoad/reapplyModel.ts
function reapplyModel(el) {
  const id = el.getAttribute("data-state-model");
  if (!id || id.startsWith("__each-item__")) return;
  const source = lookup(id);
  if (!isSubscribable(source)) return;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    el.value = String(source.get() ?? "");
  }
}

// src/runtime/runOnPageLoad/reapplyHtml.ts
function reapplyHtml(el) {
  const id = el.getAttribute("data-state-html");
  if (!id || id.startsWith("__each-item__")) return;
  const source = lookup(id);
  if (!isSubscribable(source)) return;
  el.innerHTML = String(source.get());
}

// src/runtime/runOnPageLoad/reapplyAttribute.ts
function reapplyAttribute(el) {
  const spec = el.getAttribute("data-state-attribute");
  if (!spec) return;
  let parsed;
  try {
    parsed = JSON.parse(spec);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object" || typeof parsed.condition !== "string" || typeof parsed.name !== "string") return;
  const { condition, name, value, valueSignal } = parsed;
  if (condition.startsWith("__each-item__")) return;
  const cond = lookup(condition);
  if (!isSubscribable(cond)) return;
  if (!cond.get()) {
    el.removeAttribute(name);
    return;
  }
  let attrValue = "";
  if (typeof value === "string") {
    attrValue = value;
  } else if (typeof valueSignal === "string") {
    const vs = lookup(valueSignal);
    if (isSubscribable(vs)) attrValue = String(vs.get());
  }
  el.setAttribute(name, attrValue);
}

// src/runtime/runOnPageLoad/reapplyState.ts
function reapplyState() {
  for (const el of document.querySelectorAll("*")) {
    reapplyText(el);
    reapplyModel(el);
    reapplyHtml(el);
    reapplyAttribute(el);
  }
}

// src/runtime/runOnPageLoad/installHmrRewire.ts
function installHmrRewire(hot = import.meta.hot) {
  if (!hot) return;
  if (state2.hmrObserver) return;
  if (typeof MutationObserver === "undefined") return;
  if (typeof document === "undefined" || !document.body) return;
  state2.hmrObserver = new MutationObserver((mutations) => {
    const toRewire = /* @__PURE__ */ new Set();
    const strippedElements = /* @__PURE__ */ new Set();
    let needsReapply = false;
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) wireTree(node);
      }
      if (m.removedNodes.length > 0) {
        let ancestor = m.target;
        while (ancestor && !ancestor.hasAttribute("data-state-each")) {
          ancestor = ancestor.parentElement;
        }
        if (ancestor && !stateIsInSync(ancestor)) {
          toRewire.add(ancestor);
          needsReapply = true;
        }
      }
      if (m.type === "attributes" && m.attributeName === "data-state-wired") {
        const el = m.target;
        if (!el.hasAttribute("data-state-wired")) {
          needsReapply = true;
          strippedElements.add(el);
        }
      }
    }
    for (const el of toRewire) {
      el.removeAttribute("data-state-wired");
      wireTree(el);
    }
    if (needsReapply) {
      reapplyState();
      for (const el of strippedElements) {
        if (hasStateAttribute(el)) {
          el.setAttribute("data-state-wired", "");
        }
      }
    }
  });
  state2.hmrObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-state-wired"]
  });
}
function hasStateAttribute(el) {
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith("data-state-")) return true;
  }
  return false;
}

// src/runtime/runOnPageLoad/runOnPageLoad.ts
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
