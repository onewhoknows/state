// src/fe/scheduler.ts
var pendingComputeds = /* @__PURE__ */ new Set();
var isFlushing = false;
function resetScheduler() {
  pendingComputeds.clear();
  isFlushing = false;
}

// src/fe/batch.ts
var batchDepth = 0;
var flushing = false;
var pendingSignals = /* @__PURE__ */ new Set();
function resetBatch() {
  batchDepth = 0;
  flushing = false;
  pendingSignals.clear();
}

// src/runtime/registry.ts
var registry = /* @__PURE__ */ new Map();
function clearRegistry() {
  registry.clear();
}

// src/fe/persist/signalsByKey.ts
var signalsByKey = /* @__PURE__ */ new Map();

// src/fe/persist/startStorageSync.ts
var storageSyncStarted = false;
function resetStorageSync() {
  storageSyncStarted = false;
}

// src/testing/testState.ts
function testState() {
  clearRegistry();
  signalsByKey.clear();
  resetStorageSync();
  resetScheduler();
  resetBatch();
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
