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
} from "../chunk-PLSWBVXE.js";

// src/testing/vitest.ts
import { expect } from "vitest";

// src/testing/matchers/matchesPayload.ts
function isStateRef(v) {
  return v !== null && (typeof v === "object" || typeof v === "function") && "__id" in v && typeof v.__id === "string";
}
function matchesPayload(actual, expected) {
  if (expected && typeof expected === "object" && "asymmetricMatch" in expected) {
    return expected.asymmetricMatch(actual);
  }
  if (isStateRef(expected)) {
    return actual === expected.__id;
  }
  if (expected && typeof expected === "object" && !Array.isArray(expected) && Object.keys(expected).length === 0) {
    return actual == null || typeof actual === "object";
  }
  if (typeof expected !== "object" || expected === null) {
    return Object.is(actual, expected);
  }
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) return false;
    return expected.every((v, i) => matchesPayload(actual[i], v));
  }
  if (typeof actual !== "object" || actual === null) return false;
  for (const key of Object.keys(expected)) {
    if (!matchesPayload(actual[key], expected[key])) {
      return false;
    }
  }
  return true;
}

// src/testing/matchers/toHaveOnEvent.ts
function isActionRef(v) {
  return v !== null && (typeof v === "object" || typeof v === "function") && "__kind" in v && v.__kind === "action" && "__id" in v && typeof v.__id === "string";
}
function toHaveOnEvent(received, eventName, expected) {
  const actual = getOnEvent(received, eventName);
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-on-${eventName}, but the attribute was not present`
    };
  }
  const normalized = isActionRef(expected) ? { id: expected.__id } : expected;
  const pass = matchesPayload(actual, normalized);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have onEvent('${eventName}') matching ${this.utils.printExpected(normalized)}
Received: ${this.utils.printReceived(actual)}` : `expected onEvent('${eventName}') to match ${this.utils.printExpected(normalized)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/matchers/toHaveOnChange.ts
function isActionRef2(v) {
  return v !== null && (typeof v === "object" || typeof v === "function") && "__kind" in v && v.__kind === "action" && "__id" in v && typeof v.__id === "string";
}
function toHaveOnChange(received, expected) {
  const actual = getOnChange(received);
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-on-change, but the attribute was not present`
    };
  }
  const normalized = isActionRef2(expected) ? { id: expected.__id } : expected;
  const pass = matchesPayload(actual, normalized);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have onChange matching ${this.utils.printExpected(normalized)}
Received: ${this.utils.printReceived(actual)}` : `expected onChange to match ${this.utils.printExpected(normalized)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/matchers/toHaveOnMount.ts
function isActionRef3(v) {
  return v !== null && (typeof v === "object" || typeof v === "function") && "__kind" in v && v.__kind === "action" && "__id" in v && typeof v.__id === "string";
}
function toHaveOnMount(received, expected) {
  const actual = getOnMount(received);
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-on-mount, but the attribute was not present`
    };
  }
  const normalized = isActionRef3(expected) ? { id: expected.__id } : expected;
  const pass = matchesPayload(actual, normalized);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have onMount matching ${this.utils.printExpected(normalized)}
Received: ${this.utils.printReceived(actual)}` : `expected onMount to match ${this.utils.printExpected(normalized)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/matchers/toHaveText.ts
function toHaveText(received, expected) {
  const actual = getSetText(received);
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-text, but the attribute was not present`
    };
  }
  const pass = matchesPayload(actual, expected);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have text binding ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}` : `expected text binding to match ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/matchers/toHaveModel.ts
function toHaveModel(received, expected) {
  const actual = getModel(received);
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-model, but the attribute was not present`
    };
  }
  const pass = matchesPayload(actual, expected);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have model binding ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}` : `expected model binding to match ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/matchers/toHaveHtml.ts
function toHaveHtml(received, expected) {
  const actual = getSetHtml(received);
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-html, but the attribute was not present`
    };
  }
  const pass = matchesPayload(actual, expected);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have html binding ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}` : `expected html binding to match ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/matchers/toHaveAttribute.ts
function toHaveAttribute(received, expected) {
  const actual = getSetAttribute(received);
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-attribute, but the attribute was not present`
    };
  }
  const pass = matchesPayload(actual, expected);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have attribute binding matching ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}` : `expected attribute binding to match ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/matchers/toHaveEach.ts
function toHaveEach(received, expected) {
  const actual = getEachConfig(received);
  if (actual === null) {
    return {
      pass: false,
      message: () => `expected element to have data-state-each and data-state-key, but one was missing`
    };
  }
  const pass = matchesPayload(actual, expected);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have each config matching ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}` : `expected each config to match ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/matchers/toHaveEachTemplate.ts
function toHaveEachTemplate(received) {
  const template = getEachTemplate(received);
  const pass = template !== null;
  return {
    pass,
    message: () => this.isNot ? `expected element NOT to have a <template data-each-template> descendant` : `expected element to have a <template data-each-template> descendant`
  };
}

// src/testing/matchers/toHaveStateAttrs.ts
function toHaveStateAttrs(received, expected) {
  const actual = getStateAttrs(received);
  if (expected && typeof expected === "object" && !Array.isArray(expected) && !("asymmetricMatch" in expected)) {
    for (const key of Object.keys(expected)) {
      if (!(key in actual)) {
        return {
          pass: false,
          message: () => `expected element to have state attribute "${key}"
Received state attrs: ${this.utils.printReceived(actual)}`
        };
      }
    }
  }
  const pass = matchesPayload(actual, expected);
  return {
    pass,
    message: () => this.isNot ? `expected NOT to have state attrs matching ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}` : `expected state attrs to match ${this.utils.printExpected(expected)}
Received: ${this.utils.printReceived(actual)}`
  };
}

// src/testing/vitest.ts
expect.extend({
  toHaveOnEvent,
  toHaveOnChange,
  toHaveOnMount,
  toHaveText,
  toHaveModel,
  toHaveHtml,
  toHaveAttribute,
  toHaveEach,
  toHaveEachTemplate,
  toHaveStateAttrs
});
