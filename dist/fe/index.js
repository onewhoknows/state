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

// src/fe/persist/writePersist.ts
var pendingWrites = /* @__PURE__ */ new Map();
var DEBOUNCE_MS = 100;
function writeNow(info, value) {
  try {
    const storage = info.type === "localStorage" ? globalThis.localStorage : globalThis.sessionStorage;
    if (!storage) return;
    storage.setItem(info.key, JSON.stringify(value));
  } catch {
  }
}
function writePersist(info, value) {
  const key = `${info.type}:${info.key}`;
  const pending = pendingWrites.get(key);
  if (pending) {
    pending.value = value;
    return;
  }
  writeNow(info, value);
  const timeoutId = setTimeout(() => {
    const latest = pendingWrites.get(key);
    pendingWrites.delete(key);
    if (!latest) return;
    if (latest.value !== value) {
      writeNow(info, latest.value);
    }
  }, DEBOUNCE_MS);
  pendingWrites.set(key, { info, value, timeoutId });
}
function flushPersistWrites() {
  for (const [key, pending] of Array.from(pendingWrites.entries())) {
    clearTimeout(pending.timeoutId);
    pendingWrites.delete(key);
    writeNow(pending.info, pending.value);
  }
}

// src/fe/persist/createPersist.ts
function createPersist(config) {
  if ("localStorage" in config) {
    return { type: "localStorage", key: config.localStorage };
  }
  return { type: "sessionStorage", key: config.sessionStorage };
}

// src/fe/persist/signalsByKey.ts
var signalsByKey = /* @__PURE__ */ new Map();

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

// src/fe/subscribers/subscribersMap.ts
var SUBSCRIBERS = /* @__PURE__ */ new WeakMap();
var EMPTY_SET = /* @__PURE__ */ new Set();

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

// src/fe/subscribers/getSubscribers.ts
function getSubscribers(source) {
  return SUBSCRIBERS.get(source) ?? EMPTY_SET;
}

// src/fe/scheduler/state.ts
var state = {
  pendingComputeds: /* @__PURE__ */ new Set(),
  isFlushing: false,
  /** Resolvers for domSettled() promises waiting for the scheduler to idle. */
  settledResolvers: []
};

// src/fe/scheduler/flushScheduler.ts
function isDepCallback(sub) {
  return sub.__isDepCallback === true;
}
function bucketByDepth(items) {
  const buckets = [];
  for (const comp of items) {
    const d = comp._depth;
    let bucket = buckets[d];
    if (bucket === void 0) {
      bucket = [];
      buckets[d] = bucket;
    }
    bucket.push(comp);
  }
  return buckets;
}
function flushScheduler() {
  if (state.isFlushing) return;
  state.isFlushing = true;
  try {
    while (state.pendingComputeds.size > 0) {
      const changed = /* @__PURE__ */ new Map();
      const recomputed = /* @__PURE__ */ new Set();
      while (state.pendingComputeds.size > 0) {
        const buckets = bucketByDepth(state.pendingComputeds);
        state.pendingComputeds.clear();
        for (let depth = 0; depth < buckets.length; depth++) {
          const batch2 = buckets[depth];
          if (batch2 === void 0) continue;
          for (const comp of batch2) {
            if (recomputed.has(comp)) continue;
            recomputed.add(comp);
            const oldVal = comp._peekValue();
            comp._forceRecompute();
            const newVal = comp._peekValue();
            if (!Object.is(oldVal, newVal)) {
              changed.set(comp, oldVal);
            }
          }
        }
        for (let depth = 0; depth < buckets.length; depth++) {
          const batch2 = buckets[depth];
          if (batch2 === void 0) continue;
          for (const comp of batch2) {
            if (!changed.has(comp)) continue;
            const newVal = comp._peekValue();
            const subs = Array.from(getSubscribers(comp));
            for (const sub of subs) {
              if (isDepCallback(sub)) sub(newVal);
            }
          }
        }
      }
      const changedBuckets = bucketByDepth(changed.keys());
      for (let depth = 0; depth < changedBuckets.length; depth++) {
        const batch2 = changedBuckets[depth];
        if (batch2 === void 0) continue;
        for (const comp of batch2) {
          const newVal = comp._peekValue();
          const subs = Array.from(getSubscribers(comp));
          for (const sub of subs) {
            if (!isDepCallback(sub)) sub(newVal);
          }
        }
      }
    }
  } finally {
    state.isFlushing = false;
    if (state.settledResolvers.length > 0) {
      const resolvers = state.settledResolvers;
      state.settledResolvers = [];
      for (const r of resolvers) r();
    }
  }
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

// src/fe/batch.ts
var batchDepth = 0;
var flushing = false;
var pendingSignals = /* @__PURE__ */ new Set();
function deferNotify(sig) {
  pendingSignals.add(sig);
}
function batch(fn) {
  batchDepth++;
  try {
    return fn();
  } finally {
    batchDepth--;
    if (batchDepth === 0 && pendingSignals.size > 0) {
      flush();
    }
  }
}
function flush() {
  if (flushing) return;
  flushing = true;
  try {
    while (pendingSignals.size > 0) {
      const currentBatch = pendingSignals;
      pendingSignals = /* @__PURE__ */ new Set();
      for (const sig of currentBatch) {
        const value = sig.get();
        for (const sub of Array.from(getSubscribers(sig))) {
          sub(value);
        }
      }
      flushScheduler();
    }
  } finally {
    flushing = false;
  }
}

// src/fe/makeDomContext.ts
function makeDomContext(el) {
  if (typeof document === "undefined") {
    return {
      doc: null,
      win: null,
      html: null,
      body: null,
      el: null
    };
  }
  return {
    doc: document,
    win: window,
    html: document.documentElement,
    body: document.body ?? document.documentElement,
    el: el ?? document.documentElement
  };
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

// src/fe/persist/removePersistSignal.ts
function removePersistSignal(sig) {
  for (const [key, entries] of signalsByKey) {
    const idx = entries.findIndex((e) => e.signal === sig);
    if (idx !== -1) {
      entries.splice(idx, 1);
      if (entries.length === 0) signalsByKey.delete(key);
    }
  }
}

// src/runtime/registry.ts
var registry = /* @__PURE__ */ new Map();
function register(state2) {
  for (const value of Object.values(state2)) {
    const id = value.__id;
    if (typeof id === "string") {
      registry.set(id, value);
    }
  }
}
function lookup(id) {
  return registry.get(id);
}
function unregister(id) {
  const val = registry.get(id);
  if (val && (val.__kind === "signal" || val.__kind === "array" || val.__kind === "object")) {
    removePersistSignal(val);
  }
  registry.delete(id);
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

// src/fe/scheduler/domSettled.ts
function domSettled() {
  if (state.pendingComputeds.size === 0 && !state.isFlushing) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    state.settledResolvers.push(resolve);
  });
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
    inc: () => sig.set(sig.get() + 1),
    dec: () => sig.set(sig.get() - 1),
    add: (n) => sig.set(sig.get() + n),
    sub: (n) => sig.set(sig.get() - n),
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

// src/runtime/eachState.ts
var STATES = /* @__PURE__ */ new WeakMap();
function setEachState(wrapper, state2) {
  STATES.set(wrapper, state2);
}
function getEachState(wrapper) {
  return STATES.get(wrapper);
}
function registerEachBinding(state2, keyValue, field, apply) {
  let list = state2.bindings.get(keyValue);
  if (!list) {
    list = [];
    state2.bindings.set(keyValue, list);
  }
  list.push({ field, apply });
}

// src/makeEachItem/makeEachItem.ts
function makeEachItem(keyValue, item, index) {
  const feEachItem = (key) => {
    if (key === void 0) return item;
    const field = {
      __kind: "eachField",
      __id: `__each-item__:${keyValue}:${String(key)}`,
      __eachItemKey: keyValue,
      __field: String(key),
      __index: index,
      get: () => item[key],
      untrack: () => item[key],
      subscribe: () => () => {
      }
    };
    return field;
  };
  Object.assign(feEachItem, {
    __kind: "feEachItem",
    __eachItemKey: keyValue,
    __index: index
  });
  return feEachItem;
}

// src/runtime/wire/getAnEachItem.ts
function getAnEachItem(el) {
  const childEl = el.closest("[data-each-item]");
  if (!childEl) return void 0;
  const childKey = childEl.getAttribute("data-each-item");
  if (!childKey) return void 0;
  const wrapper = el.closest("[data-state-each]");
  if (!wrapper) return void 0;
  const state2 = getEachState(wrapper);
  if (!state2) return void 0;
  const itemsMap = state2.itemsByKey;
  const indexMap = state2.indexByKey;
  if (itemsMap !== void 0 && itemsMap.size > 0) {
    const item2 = itemsMap.get(childKey);
    if (item2 === void 0) {
      return void 0;
    }
    const index2 = indexMap?.get(childKey);
    if (index2 !== void 0) {
      const rawKey2 = item2[state2.keyField];
      const keyValue2 = typeof rawKey2 === "string" || typeof rawKey2 === "number" ? rawKey2 : childKey;
      return makeEachItem(keyValue2, item2, index2);
    }
  }
  const listSignal = lookup(state2.listId);
  if (!listSignal) return void 0;
  if (listSignal.__kind !== "signal" && listSignal.__kind !== "array") return void 0;
  const list = listSignal.get();
  const index = list.findIndex((it) => String(it[state2.keyField]) === childKey);
  if (index === -1) return void 0;
  const item = list[index];
  const rawKey = item[state2.keyField];
  const keyValue = typeof rawKey === "string" || typeof rawKey === "number" ? rawKey : childKey;
  return makeEachItem(keyValue, item, index);
}

// src/runtime/wire/wireOnChange.ts
var ON_CHANGE_ATTR = "data-state-on-change";
var WIRED_MARKER = "data-state-on-change-wired";
function wireOnChange(el) {
  if (el.hasAttribute(WIRED_MARKER)) return;
  const raw = el.getAttribute(ON_CHANGE_ATTR);
  if (!raw) return;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object") return;
  const payload = parsed;
  if (typeof payload.id !== "string") return;
  const action = lookup(payload.id);
  if (!action || action.__kind !== "action") return;
  const rawArgs = payload.beArgs;
  const actionArgs = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
  const hasChild = payload.feEachItem === true;
  let child = void 0;
  if (hasChild) {
    child = getAnEachItem(el);
  }
  const domCtx = makeDomContext(el);
  const ctx = {
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    el,
    feEachItem: child,
    beArgs: actionArgs,
    __isChangeContext: true
  };
  const result = action(ctx);
  el.__changeListenerUnsubs = Array.isArray(result) ? result : [];
  el.setAttribute(WIRED_MARKER, "");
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

// src/runtime/resolvePropSignal.ts
function resolvePropSignal(id) {
  const lastDot = id.lastIndexOf(".");
  if (lastDot === -1) return void 0;
  const parentId = id.slice(0, lastDot);
  const propKey = id.slice(lastDot + 1);
  if (!propKey) return void 0;
  const parent = lookup(parentId);
  if (!parent || parent.__kind !== "object") return void 0;
  return parent.prop(propKey);
}

// src/runtime/resolveSource.ts
function resolveSource(id) {
  const direct = lookup(id);
  if (direct) {
    const kind = direct.__kind;
    if (kind === "signal" || kind === "computed" || kind === "array" || kind === "object") {
      return direct;
    }
    return void 0;
  }
  return resolvePropSignal(id);
}

// src/runtime/wire/wireSet.ts
var SET_PREFIX = "data-state-set-";
function wireSet(el) {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(SET_PREFIX)) continue;
    const signalId = name.slice(SET_PREFIX.length);
    if (!signalId) continue;
    const raw = el.getAttribute(name);
    if (!raw) continue;
    let value;
    try {
      value = JSON.parse(raw);
    } catch {
      continue;
    }
    const source = resolveSource(signalId);
    if (source && (source.__kind === "signal" || source.__kind === "propSignal")) {
      source.set(value);
    }
  }
}

// src/be/parseEachFieldId.ts
var EACH_FIELD_PREFIX = "__each-item__:";
function parseEachFieldId(id) {
  if (!id.startsWith(EACH_FIELD_PREFIX)) return null;
  const rest = id.slice(EACH_FIELD_PREFIX.length);
  const lastColon = rest.lastIndexOf(":");
  if (lastColon === -1) return null;
  const keyValue = rest.slice(0, lastColon);
  const field = rest.slice(lastColon + 1);
  if (!keyValue || !field) return null;
  return { keyValue, field };
}

// src/runtime/wire/wireText.ts
var TEXT_ATTR = "data-state-text";
function wireText(el) {
  const id = el.getAttribute(TEXT_ATTR);
  if (!id) return;
  const parsed = parseEachFieldId(id);
  if (parsed) {
    const wrapper = el.closest("[data-state-each]");
    if (!wrapper) return;
    const state2 = getEachState(wrapper);
    if (!state2) return;
    registerEachBinding(state2, parsed.keyValue, parsed.field, (value) => {
      el.textContent = String(value);
    });
    return;
  }
  const source = resolveSource(id);
  if (!source) return;
  if (source.__kind !== "signal" && source.__kind !== "computed" && source.__kind !== "propSignal") return;
  const elRef = new WeakRef(el);
  let unsub = null;
  unsub = source.subscribe((value) => {
    const derefed = elRef.deref();
    if (!derefed) {
      unsub?.();
      return;
    }
    derefed.textContent = String(value);
  });
}

// src/runtime/wire/wireSetAttribute.ts
var ATTR_ATTR = "data-state-attribute";
function wireSetAttribute(el) {
  const spec = el.getAttribute(ATTR_ATTR);
  if (!spec) return;
  let parsed;
  try {
    parsed = JSON.parse(spec);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object") return;
  const obj2 = parsed;
  const condId = obj2.condition;
  const name = obj2.name;
  if (typeof condId !== "string" || typeof name !== "string") return;
  if (typeof obj2.value === "string") {
    const staticValue = obj2.value;
    const condParsed = parseEachFieldId(condId);
    if (condParsed) {
      const wrapper = el.closest("[data-state-each]");
      if (!wrapper) return;
      const state2 = getEachState(wrapper);
      if (!state2) return;
      registerEachBinding(state2, condParsed.keyValue, condParsed.field, (value) => {
        if (value) el.setAttribute(name, staticValue);
        else el.removeAttribute(name);
      });
      return;
    }
    const cond = resolveSource(condId);
    if (!cond) return;
    if (cond.__kind !== "signal" && cond.__kind !== "computed" && cond.__kind !== "propSignal") return;
    const elRef = new WeakRef(el);
    let unsub = null;
    const callback = (flag) => {
      const derefed = elRef.deref();
      if (!derefed) {
        unsub?.();
        return;
      }
      if (flag) derefed.setAttribute(name, staticValue);
      else derefed.removeAttribute(name);
    };
    unsub = cond.subscribe(callback);
    return;
  }
  if (typeof obj2.valueSignal === "string") {
    const valueSig = resolveSource(obj2.valueSignal);
    if (!valueSig) return;
    if (valueSig.__kind !== "signal" && valueSig.__kind !== "computed" && valueSig.__kind !== "propSignal") return;
    const cond = resolveSource(condId);
    if (!cond) return;
    if (cond.__kind !== "signal" && cond.__kind !== "computed" && cond.__kind !== "propSignal") return;
    const elRef = new WeakRef(el);
    let unsubCond = null;
    let unsubVal = null;
    const condCb = (flag) => {
      const derefed = elRef.deref();
      if (!derefed) {
        unsubCond?.();
        unsubVal?.();
        return;
      }
      if (flag) derefed.setAttribute(name, String(valueSig.get()));
      else derefed.removeAttribute(name);
    };
    const valCb = (v) => {
      const derefed = elRef.deref();
      if (!derefed) {
        unsubCond?.();
        unsubVal?.();
        return;
      }
      if (cond.get()) {
        derefed.setAttribute(name, String(v));
      }
    };
    unsubCond = cond.subscribe(condCb);
    unsubVal = valueSig.subscribe(valCb);
  }
}

// src/runtime/wire/wireModel.ts
var MODEL_ATTR = "data-state-model";
function wireModel(el) {
  const id = el.getAttribute(MODEL_ATTR);
  if (!id) return;
  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return;
  const input = el;
  const parsed = parseEachFieldId(id);
  if (parsed) {
    const wrapper = el.closest("[data-state-each]");
    if (!wrapper) return;
    const state2 = getEachState(wrapper);
    if (!state2) return;
    const { keyValue, field } = parsed;
    registerEachBinding(state2, keyValue, field, (value) => {
      input.value = String(value ?? "");
    });
    input.addEventListener("input", () => {
      const listSignal = lookup(state2.listId);
      if (!listSignal || listSignal.__kind !== "signal") return;
      const newValue = input.value;
      listSignal.update(({ value }) => {
        let idx = -1;
        for (let i = 0; i < value.length; i++) {
          if (String(value[i][state2.keyField]) === keyValue) {
            idx = i;
            break;
          }
        }
        if (idx === -1) return value;
        const next = [...value];
        next[idx] = { ...value[idx], [field]: newValue };
        return next;
      });
    });
    return;
  }
  const source = resolveSource(id);
  if (!source) return;
  if (source.__kind !== "signal" && source.__kind !== "propSignal") return;
  const elRef = new WeakRef(input);
  let unsub = null;
  const callback = (v) => {
    const derefed = elRef.deref();
    if (!derefed) {
      unsub?.();
      return;
    }
    derefed.value = String(v ?? "");
  };
  unsub = source.subscribe(callback);
  input.addEventListener("input", () => {
    source.set(input.value);
  });
}

// src/runtime/wire/wireOnEvent/getCurrentEachItem.ts
function getCurrentEachItem(e) {
  const currentTarget = e.currentTarget;
  if (!currentTarget) return void 0;
  return getAnEachItem(currentTarget);
}

// src/runtime/wire/wireOnEvent/wireOnEvent.ts
var ON_PREFIX = "data-state-on-";
var ON_MOUNT_ATTR = "data-state-on-mount";
function wireOnEvent(el) {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(ON_PREFIX)) continue;
    if (name === ON_MOUNT_ATTR) continue;
    const eventName = name.slice(ON_PREFIX.length);
    if (!eventName) continue;
    const raw = el.getAttribute(name);
    if (!raw) continue;
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      continue;
    }
    if (!parsed || typeof parsed !== "object") continue;
    const payload = parsed;
    if (typeof payload.id !== "string") continue;
    const actionId = payload.id;
    const beArgs = payload.beArgs && typeof payload.beArgs === "object" && !Array.isArray(payload.beArgs) ? payload.beArgs : {};
    const options = payload.options;
    const hasFeEachItem = payload.feEachItem === true;
    const listener = (e) => {
      const action = lookup(actionId);
      if (!action || action.__kind !== "action") return;
      let feEachItem = void 0;
      if (hasFeEachItem) {
        feEachItem = getCurrentEachItem(e);
        if (feEachItem === void 0) return;
      }
      const domCtx = makeDomContext(el);
      const ctx = {
        el,
        beArgs,
        feEachItem,
        doc: domCtx.doc,
        win: domCtx.win,
        html: domCtx.html,
        body: domCtx.body,
        __isEventContext: true,
        event: e
      };
      action(ctx);
    };
    if (options && Object.keys(options).length > 0) {
      el.addEventListener(eventName, listener, options);
    } else {
      el.addEventListener(eventName, listener);
    }
  }
}

// src/runtime/wire/wireHtml.ts
var HTML_ATTR = "data-state-html";
function wireHtml(el) {
  const id = el.getAttribute(HTML_ATTR);
  if (!id) return;
  const source = resolveSource(id);
  if (!source) return;
  if (source.__kind !== "signal" && source.__kind !== "computed" && source.__kind !== "propSignal") return;
  const elRef = new WeakRef(el);
  let unsub = null;
  const apply = (value) => {
    const derefed = elRef.deref();
    if (!derefed) {
      unsub?.();
      return;
    }
    derefed.innerHTML = String(value ?? "");
    for (const descendant of Array.from(derefed.querySelectorAll("*"))) {
      if (hasStateAttribute(descendant)) {
        wireElement(descendant);
      }
    }
  };
  unsub = source.subscribe(apply);
}
function hasStateAttribute(el) {
  for (const name of el.getAttributeNames()) {
    if (name.startsWith("data-state-")) return true;
  }
  return false;
}

// src/runtime/wire/wireOnMount.ts
var ON_MOUNT_ATTR2 = "data-state-on-mount";
function wireOnMount(el) {
  const spec = el.getAttribute(ON_MOUNT_ATTR2);
  if (!spec) return;
  let parsed;
  try {
    parsed = JSON.parse(spec);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object") return;
  const payload = parsed;
  if (typeof payload.id !== "string") return;
  const action = lookup(payload.id);
  if (!action || action.__kind !== "action") return;
  const actionArgs = payload.beArgs && typeof payload.beArgs === "object" && !Array.isArray(payload.beArgs) ? payload.beArgs : {};
  const hasChild = payload.feEachItem === true;
  let feEachItem = void 0;
  if (hasChild) {
    feEachItem = getAnEachItem(el);
    if (feEachItem === void 0) return;
  }
  const domCtx = makeDomContext(el);
  const ctx = {
    el,
    feEachItem,
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    beArgs: actionArgs,
    __isMountContext: true
  };
  action(ctx);
}

// src/runtime/wire/wireEach/reorderEachItems.ts
function reorderEachItems(wrapper, state2, newList) {
  if (!state2.template) return;
  const template = state2.template;
  const expected = [];
  for (const item of newList) {
    const keyValue = String(item[state2.keyField]);
    const elements = state2.children.get(keyValue);
    if (!elements) continue;
    expected.push(...elements);
  }
  for (let i = expected.length - 1; i >= 0; i--) {
    const el = expected[i];
    const expectedNext = i === expected.length - 1 ? template : expected[i + 1];
    if (el.nextElementSibling !== expectedNext) {
      wrapper.insertBefore(el, expectedNext);
    }
  }
}

// src/runtime/wire/wireEach/reconcileEachItems/scanAndUpdate.ts
function scanAndUpdate(state2, newList) {
  const newKeys = /* @__PURE__ */ new Set();
  const toAdd = [];
  let matched = 0;
  if (!state2.indexByKey) state2.indexByKey = /* @__PURE__ */ new Map();
  else state2.indexByKey.clear();
  for (let i = 0; i < newList.length; i++) {
    const item = newList[i];
    const keyValue = String(item[state2.keyField]);
    newKeys.add(keyValue);
    state2.indexByKey.set(keyValue, i);
    if (state2.children.has(keyValue)) {
      matched++;
      const oldItem = state2.lastItems.get(keyValue);
      if (Object.is(oldItem, item)) continue;
      const bindings = state2.bindings.get(keyValue);
      if (bindings) {
        for (const binding of bindings) {
          binding.apply(item[binding.field]);
        }
      }
      state2.lastItems.set(keyValue, item);
      state2.itemsByKey?.set(keyValue, item);
    } else {
      toAdd.push(item);
    }
  }
  return { newKeys, toAdd, matched };
}

// src/runtime/wire/wireEach/reconcileEachItems/removeOrphans.ts
function removeOrphans(state2, newKeys, matched) {
  if (matched >= state2.children.size) return;
  for (const [keyValue, elements] of state2.children) {
    if (newKeys.has(keyValue)) continue;
    for (const el of elements) {
      if (el.childElementCount > 0) {
        for (const nested of Array.from(el.querySelectorAll("[data-state-each]"))) {
          const nestedState = getEachState(nested);
          if (nestedState?.cleanup) nestedState.cleanup();
        }
      }
      el.remove();
    }
    state2.children.delete(keyValue);
    state2.bindings.delete(keyValue);
    state2.lastItems.delete(keyValue);
    state2.itemsByKey?.delete(keyValue);
  }
}

// src/runtime/wire/wireEach/substituteKey.ts
function substituteKey(el, keyValue) {
  for (const attrName of el.getAttributeNames()) {
    const attrValue = el.getAttribute(attrName);
    if (!attrValue || !attrValue.includes("__KEY__")) continue;
    el.setAttribute(attrName, attrValue.replace(/__KEY__/g, keyValue));
  }
}

// src/runtime/wire/wireEach/cloneTemplateEachItem.ts
function cloneTemplateEachItem(template, keyValue) {
  const fragment = template.content.cloneNode(true);
  const elements = Array.from(fragment.children);
  for (const el of elements) {
    substituteKey(el, keyValue);
    for (const desc of Array.from(el.querySelectorAll("*"))) {
      substituteKey(desc, keyValue);
    }
  }
  return elements;
}

// src/runtime/wire/wireEach/reconcileEachItems/addNew.ts
function addNew(wrapper, state2, toAdd) {
  for (const item of toAdd) {
    const keyValue = String(item[state2.keyField]);
    if (!state2.template) continue;
    const template = state2.template;
    const elements = cloneTemplateEachItem(template, keyValue);
    if (elements.length === 0) continue;
    for (const el of elements) {
      wrapper.insertBefore(el, template);
    }
    state2.children.set(keyValue, elements);
    for (const el of elements) wireTree(el);
    state2.lastItems.set(keyValue, item);
    state2.itemsByKey?.set(keyValue, item);
    const bindings = state2.bindings.get(keyValue);
    if (bindings) {
      for (const binding of bindings) {
        binding.apply(item[binding.field]);
      }
    }
  }
}

// src/runtime/wire/wireEach/reconcileEachItems/checkOrderChanged.ts
function checkOrderChanged(state2, newList) {
  const currentOrder = state2.childrenOrder ?? Array.from(state2.children.keys());
  if (currentOrder.length !== newList.length) return true;
  for (let i = 0; i < newList.length; i++) {
    if (currentOrder[i] !== String(newList[i][state2.keyField])) return true;
  }
  return false;
}

// src/runtime/wire/wireEach/reconcileEachItems/reconcileEachItems.ts
function reconcileEachItems(wrapper, state2, newList) {
  const { newKeys, toAdd, matched } = scanAndUpdate(state2, newList);
  removeOrphans(state2, newKeys, matched);
  addNew(wrapper, state2, toAdd);
  if (state2.childrenOrder) {
    state2.childrenOrder.length = 0;
    for (const item of newList) {
      state2.childrenOrder.push(String(item[state2.keyField]));
    }
  }
  const orderChanged = checkOrderChanged(state2, newList);
  return { orderChanged };
}

// src/runtime/wire/wireEach/diff.ts
function diff(wrapper, state2) {
  const currentList = lookup(state2.listId);
  if (!currentList || currentList.__kind !== "signal") return;
  const newList = currentList.get();
  const { orderChanged } = reconcileEachItems(wrapper, state2, newList);
  if (orderChanged) {
    reorderEachItems(wrapper, state2, newList);
  }
}

// src/runtime/wire/wireEach/collectEachItems.ts
var EACH_ITEM_ATTR = "data-each-item";
function collectEachItems(wrapper) {
  const eachItems = /* @__PURE__ */ new Map();
  for (const child of Array.from(wrapper.children)) {
    const keyValue = child.getAttribute(EACH_ITEM_ATTR);
    if (!keyValue) continue;
    if (keyValue === "__KEY__") continue;
    let arr2 = eachItems.get(keyValue);
    if (!arr2) {
      arr2 = [];
      eachItems.set(keyValue, arr2);
    }
    arr2.push(child);
  }
  return eachItems;
}

// src/runtime/wire/wireEach/findTemplateInChildren.ts
var TEMPLATE_ATTR = "data-each-template";
function findTemplateInChildren(wrapper) {
  for (const child of Array.from(wrapper.children)) {
    if (child.tagName === "TEMPLATE" && child.hasAttribute(TEMPLATE_ATTR)) {
      return child;
    }
  }
  return null;
}

// src/runtime/wire/wireEach/primeEachStateFromList.ts
function primeEachStateFromList(state2, initialList) {
  for (let i = 0; i < initialList.length; i++) {
    const item = initialList[i];
    const keyValue = String(item[state2.keyField]);
    state2.lastItems.set(keyValue, item);
    state2.itemsByKey.set(keyValue, item);
    state2.indexByKey.set(keyValue, i);
  }
}

// src/runtime/wire/wireEach/addOneEachItem.ts
function addOneEachItem(wrapper, state2, item, index, keyValue) {
  const order = state2.childrenOrder;
  if (!order || !state2.template) return;
  const template = state2.template;
  const elements = cloneTemplateEachItem(template, keyValue);
  if (elements.length === 0) return;
  const existingKey = order[index];
  const referenceEl = existingKey ? state2.children.get(existingKey)?.[0] ?? template : template;
  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl);
  }
  order.splice(index, 0, keyValue);
  state2.children.set(keyValue, elements);
  state2.lastItems.set(keyValue, item);
  state2.itemsByKey?.set(keyValue, item);
  const indexByKey = state2.indexByKey;
  if (indexByKey) {
    if (index < indexByKey.size) {
      for (const [k, v] of indexByKey) {
        if (v >= index) indexByKey.set(k, v + 1);
      }
    }
    indexByKey.set(keyValue, index);
  }
  for (const el of elements) wireTree(el);
  const bindings = state2.bindings.get(keyValue);
  if (bindings) {
    for (const binding of bindings) {
      binding.apply(item[binding.field]);
    }
  }
}

// src/runtime/wire/wireEach/removeOneEachItem.ts
function removeOneEachItem(state2, index, keyValue) {
  const order = state2.childrenOrder;
  if (!order) return;
  const elements = state2.children.get(keyValue);
  if (!elements) return;
  for (const el of elements) {
    if (el.childElementCount > 0) {
      for (const nested of Array.from(el.querySelectorAll("[data-state-each]"))) {
        const nestedState = getEachState(nested);
        if (nestedState?.cleanup) nestedState.cleanup();
      }
    }
    el.remove();
  }
  order.splice(index, 1);
  state2.children.delete(keyValue);
  state2.bindings.delete(keyValue);
  state2.lastItems.delete(keyValue);
  state2.itemsByKey?.delete(keyValue);
  const indexByKey = state2.indexByKey;
  if (indexByKey) {
    indexByKey.delete(keyValue);
    if (index < indexByKey.size) {
      for (const [k, v] of indexByKey) {
        if (v > index) indexByKey.set(k, v - 1);
      }
    }
  }
}

// src/runtime/wire/wireEach/updateOneEachItem.ts
function updateOneEachItem(state2, keyValue, item) {
  const oldItem = state2.lastItems.get(keyValue);
  if (Object.is(oldItem, item)) return;
  const bindings = state2.bindings.get(keyValue);
  if (bindings) {
    for (const binding of bindings) {
      binding.apply(item[binding.field]);
    }
  }
  state2.lastItems.set(keyValue, item);
  state2.itemsByKey?.set(keyValue, item);
}

// src/runtime/wire/wireEach/moveOneEachItem.ts
function moveOneEachItem(wrapper, state2, from, to, keyValue) {
  const order = state2.childrenOrder;
  if (!order) return;
  const elements = state2.children.get(keyValue);
  if (!elements) return;
  order.splice(from, 1);
  order.splice(to, 0, keyValue);
  const referenceKey = order[to + 1];
  const referenceEl = referenceKey ? state2.children.get(referenceKey)?.[0] ?? state2.template : state2.template;
  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl ?? null);
  }
  const indexByKey = state2.indexByKey;
  if (indexByKey && from !== to) {
    if (from < to) {
      for (const [k, v] of indexByKey) {
        if (v > from && v <= to) indexByKey.set(k, v - 1);
      }
    } else {
      for (const [k, v] of indexByKey) {
        if (v >= to && v < from) indexByKey.set(k, v + 1);
      }
    }
    indexByKey.set(keyValue, to);
  }
}

// src/runtime/wire/wireEach/handleArrayDelta.ts
function handleArrayDelta(wrapper, state2, delta) {
  const order = state2.childrenOrder;
  if (!order) return;
  switch (delta.kind) {
    case "add": {
      const keyValue = String(delta.item[state2.keyField]);
      addOneEachItem(wrapper, state2, delta.item, delta.index, keyValue);
      if (state2.indexByKey) {
        const currentSize = state2.indexByKey.size;
        if (delta.index < currentSize) {
          for (const [k, v] of state2.indexByKey) {
            if (v >= delta.index) state2.indexByKey.set(k, v + 1);
          }
        }
        state2.indexByKey.set(keyValue, delta.index);
      }
      break;
    }
    case "remove": {
      const keyValue = order[delta.index];
      if (!keyValue) return;
      removeOneEachItem(state2, delta.index, keyValue);
      if (state2.indexByKey) {
        state2.indexByKey.delete(keyValue);
        const newSize = state2.indexByKey.size;
        if (delta.index < newSize) {
          for (const [k, v] of state2.indexByKey) {
            if (v > delta.index) state2.indexByKey.set(k, v - 1);
          }
        }
      }
      break;
    }
    case "update": {
      const keyValue = order[delta.index];
      if (!keyValue) return;
      updateOneEachItem(state2, keyValue, delta.item);
      break;
    }
    case "move": {
      const keyValue = order[delta.from];
      if (!keyValue) return;
      moveOneEachItem(wrapper, state2, delta.from, delta.to, keyValue);
      if (state2.indexByKey && delta.from !== delta.to) {
        if (delta.from < delta.to) {
          for (const [k, v] of state2.indexByKey) {
            if (v > delta.from && v <= delta.to) state2.indexByKey.set(k, v - 1);
          }
        } else {
          for (const [k, v] of state2.indexByKey) {
            if (v >= delta.to && v < delta.from) state2.indexByKey.set(k, v + 1);
          }
        }
        state2.indexByKey.set(keyValue, delta.to);
      }
      break;
    }
    case "set": {
      reconcileEachItems(wrapper, state2, delta.list);
      break;
    }
  }
}

// src/runtime/wire/wireEach/wireEachFromArray.ts
function wireEachFromArray(wrapper, listSignal, listId, keyField) {
  const prev = getEachState(wrapper);
  prev?.cleanup?.();
  const template = findTemplateInChildren(wrapper);
  const feEachItems = collectEachItems(wrapper);
  const feEachItemOrder = Array.from(feEachItems.keys());
  const state2 = {
    listId,
    keyField,
    template,
    children: feEachItems,
    childrenOrder: feEachItemOrder,
    bindings: /* @__PURE__ */ new Map(),
    lastItems: /* @__PURE__ */ new Map(),
    itemsByKey: /* @__PURE__ */ new Map(),
    indexByKey: /* @__PURE__ */ new Map()
  };
  setEachState(wrapper, state2);
  for (const elements of feEachItems.values()) {
    for (const el of elements) wireTree(el);
  }
  const initialList = listSignal.get();
  primeEachStateFromList(state2, initialList);
  if (feEachItems.size !== initialList.length) {
    reconcileEachItems(wrapper, state2, initialList);
  }
  state2.cleanup = listSignal.subscribeDelta((delta) => {
    handleArrayDelta(wrapper, state2, delta);
  });
}

// src/runtime/wire/wireEach/subscribeSkipFirst.ts
function subscribeSkipFirst(signal2, callback) {
  let isFirst = true;
  return signal2.subscribe((v) => {
    if (isFirst) {
      isFirst = false;
      return;
    }
    callback(v);
  });
}

// src/runtime/wire/wireEach/wireEach.ts
var KEY_ATTR = "data-state-key";
var EACH_ATTR = "data-state-each";
function wireEach(wrapper) {
  const listId = wrapper.getAttribute(EACH_ATTR);
  const keyField = wrapper.getAttribute(KEY_ATTR);
  if (!listId || !keyField) return;
  const listSignal = lookup(listId);
  if (!listSignal) return;
  if (listSignal.__kind === "array") {
    wireEachFromArray(wrapper, listSignal, listId, keyField);
    return;
  }
  if (listSignal.__kind !== "signal") return;
  const prev = getEachState(wrapper);
  prev?.cleanup?.();
  const template = findTemplateInChildren(wrapper);
  const feEachItems = collectEachItems(wrapper);
  const state2 = {
    listId,
    keyField,
    template,
    children: feEachItems,
    bindings: /* @__PURE__ */ new Map(),
    lastItems: /* @__PURE__ */ new Map(),
    itemsByKey: /* @__PURE__ */ new Map(),
    indexByKey: /* @__PURE__ */ new Map()
  };
  setEachState(wrapper, state2);
  for (const elements of feEachItems.values()) {
    for (const el of elements) {
      wireTree(el);
    }
  }
  const initialList = listSignal.get();
  primeEachStateFromList(state2, initialList);
  const diffFn = () => diff(wrapper, state2);
  const ssrMatchesList = feEachItems.size === initialList.length;
  state2.cleanup = ssrMatchesList ? subscribeSkipFirst(listSignal, diffFn) : listSignal.subscribe(diffFn);
}

// src/runtime/wire/wireElement.ts
var WIRED_MARKER2 = "data-state-wired";
function wireElement(el) {
  if (el.hasAttribute(WIRED_MARKER2)) return;
  wireEach(el);
  wireSet(el);
  wireText(el);
  wireSetAttribute(el);
  wireModel(el);
  wireOnEvent(el);
  wireHtml(el);
  wireOnMount(el);
  wireOnChange(el);
  el.setAttribute(WIRED_MARKER2, "");
}

// src/runtime/wire/wireTree.ts
function wireTree(root) {
  if (root instanceof Element && hasStateAttribute2(root)) {
    wireElement(root);
  }
  for (const el of root.querySelectorAll("*")) {
    if (hasStateAttribute2(el)) {
      wireElement(el);
    }
  }
}
function hasStateAttribute2(el) {
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith("data-state-")) return true;
  }
  return false;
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

// src/fe/persist/handleStorageEvent.ts
function handleStorageEvent(e) {
  if (!e.key) return;
  if (e.storageArea !== localStorage) return;
  const entries = signalsByKey.get(e.key);
  if (!entries) return;
  if (e.newValue === null) {
    for (const { signal: signal2, initial } of entries) signal2.set(initial);
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(e.newValue);
  } catch {
    return;
  }
  for (const { signal: signal2 } of entries) {
    signal2.set(parsed);
  }
}

// src/fe/persist/handleVisibilityChange.ts
function handleVisibilityChange() {
  if (document.visibilityState === "hidden") {
    flushPersistWrites();
    return;
  }
  if (document.visibilityState !== "visible") return;
  for (const [key, entries] of signalsByKey) {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      for (const { signal: signal2, initial } of entries) signal2.set(initial);
      continue;
    }
    try {
      const parsed = JSON.parse(raw);
      for (const { signal: signal2 } of entries) signal2.set(parsed);
    } catch {
    }
  }
}

// src/fe/persist/startStorageSync.ts
var storageSyncStarted = false;
function startStorageSync() {
  if (storageSyncStarted) return;
  storageSyncStarted = true;
  if (typeof window === "undefined") return;
  window.addEventListener("storage", handleStorageEvent);
  document.addEventListener("visibilitychange", handleVisibilityChange);
}

// src/runtime/runOnPageLoad.ts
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
