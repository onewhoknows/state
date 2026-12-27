// src/fe/persist/signalsByKey.ts
var signalsByKey = /* @__PURE__ */ new Map();

// src/runtime/registry.ts
var registry = /* @__PURE__ */ new Map();
function clearRegistry() {
  registry.clear();
}

// src/fe/persist/writePersist.ts
var pendingWrites = /* @__PURE__ */ new Map();
function writeNow(info, value) {
  try {
    const storage = info.type === "localStorage" ? globalThis.localStorage : globalThis.sessionStorage;
    if (!storage) return;
    storage.setItem(info.key, JSON.stringify(value));
  } catch {
  }
}
function flushPersistWrites() {
  for (const [key, pending] of Array.from(pendingWrites.entries())) {
    clearTimeout(pending.timeoutId);
    pendingWrites.delete(key);
    writeNow(pending.info, pending.value);
  }
}

// src/fe/persist/startStorageSync.ts
var storageSyncStarted = false;
function resetStorageSync() {
  storageSyncStarted = false;
}

// src/fe/scheduler/state.ts
var state = {
  pendingComputeds: /* @__PURE__ */ new Set(),
  isFlushing: false,
  /** Resolvers for domSettled() promises waiting for the scheduler to idle. */
  settledResolvers: []
};

// src/fe/batch.ts
var batchDepth = 0;
var flushing = false;
var pendingSignals = /* @__PURE__ */ new Set();
function resetBatch() {
  batchDepth = 0;
  flushing = false;
  pendingSignals.clear();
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

// src/testing/testState.ts
function testState() {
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

// src/testing/createMountContext.ts
function createMountContext(el) {
  return makeDomContext(el);
}

// src/testing/createChangeContext.ts
function createChangeContext(el) {
  return makeDomContext(el);
}
export {
  createChangeContext,
  createMountContext,
  testState
};
