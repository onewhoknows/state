// src/testing/vitest.ts
import { expect } from "vitest";

// src/testing/readAttr.ts
function readAttr(node, name) {
  if ("getAttribute" in node && typeof node.getAttribute === "function") {
    return node.getAttribute(name);
  }
  const val = node.props?.[name];
  return typeof val === "string" ? val : null;
}

// src/testing/getOnEvent.ts
function getOnEvent(node, eventName) {
  const raw = readAttr(node, `data-state-on-${eventName}`);
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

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

// src/testing/getOnChange.ts
function getOnChange(node) {
  const raw = readAttr(node, "data-state-on-change");
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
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

// src/testing/getOnMount.ts
function getOnMount(node) {
  const raw = readAttr(node, "data-state-on-mount");
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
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

// src/testing/getSetText.ts
function getSetText(node) {
  return readAttr(node, "data-state-text");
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

// src/testing/getModel.ts
function getModel(node) {
  return readAttr(node, "data-state-model");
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

// src/testing/getSetHtml.ts
function getSetHtml(node) {
  return readAttr(node, "data-state-html");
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

// src/testing/getSetAttribute.ts
function getSetAttribute(node) {
  const raw = readAttr(node, "data-state-attribute");
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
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

// src/testing/getEachConfig.ts
function getEachConfig(node) {
  const list = readAttr(node, "data-state-each");
  const key = readAttr(node, "data-state-key");
  if (list === null || key === null) return null;
  return { list, key };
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

// src/testing/parseSelector.ts
function parseSelector(selector) {
  const parts = selector.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return [{}];
  return parts.map(parseSingle);
}
function parseSingle(s) {
  const result = {};
  let str = s;
  const attrMatch = str.match(/\[([^\]=]+)(?:=["']?([^"'\]]*)["']?)?\]/);
  if (attrMatch) {
    result.attr = attrMatch[1];
    if (attrMatch[2] !== void 0) {
      result.attrValue = attrMatch[2];
    }
    str = str.replace(attrMatch[0], "");
  }
  const classMatch = str.match(/\.([\w-]+)/);
  if (classMatch) {
    result.className = classMatch[1];
    str = str.replace(classMatch[0], "");
  }
  const idMatch = str.match(/#([\w-]+)/);
  if (idMatch) {
    result.id = idMatch[1];
    str = str.replace(idMatch[0], "");
  }
  str = str.trim();
  if (str) result.tag = str;
  return result;
}

// src/testing/matchesSelector.ts
function matchesSelector(node, sel) {
  const tagName = typeof node.tag === "string" ? node.tag : typeof node.tag === "function" ? node.tag.name || void 0 : void 0;
  if (sel.tag !== void 0 && tagName !== sel.tag) return false;
  const props = node.props ?? {};
  if (sel.className) {
    const cls = String(props.class ?? "");
    if (!cls.split(/\s+/).includes(sel.className)) return false;
  }
  if (sel.id && props.id !== sel.id) return false;
  if (sel.attr) {
    if (!(sel.attr in props)) return false;
    if (sel.attrValue !== void 0 && props[sel.attr] !== sel.attrValue) return false;
  }
  return true;
}

// src/testing/matchesChain.ts
function matchesChain(node, ancestors, chain) {
  if (chain.length === 0) return false;
  if (!matchesSelector(node, chain[chain.length - 1])) return false;
  let partIdx = chain.length - 2;
  for (let i = ancestors.length - 1; i >= 0 && partIdx >= 0; i--) {
    if (matchesSelector(ancestors[i], chain[partIdx])) {
      partIdx--;
    }
  }
  return partIdx < 0;
}

// src/testing/walkVnode.ts
function walkVnode(node, visit, ancestors = []) {
  if (node == null || typeof node === "string" || typeof node === "number" || typeof node === "boolean") {
    return false;
  }
  if (Array.isArray(node)) {
    for (const child of node) {
      if (walkVnode(child, visit, ancestors)) return true;
    }
    return false;
  }
  const v = node;
  if (visit(v, ancestors) === true) return true;
  if (v.children !== void 0) {
    ancestors.push(v);
    const stopped = walkVnode(v.children, visit, ancestors);
    ancestors.pop();
    return stopped;
  }
  return false;
}

// src/testing/find.ts
function find(vnode, selector) {
  const chain = parseSelector(selector);
  let found = null;
  walkVnode(vnode, (node, ancestors) => {
    if (matchesChain(node, ancestors, chain)) {
      found = node;
      return true;
    }
  });
  return found;
}

// src/testing/getEachTemplate.ts
function getEachTemplate(node) {
  if ("querySelector" in node && typeof node.querySelector === "function") {
    return node.querySelector("template[data-each-template]");
  }
  return find(node.children, "template[data-each-template]");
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

// src/testing/getStateAttrs.ts
var STATE_ATTR_PREFIXES = ["data-state-", "data-each-"];
var IGNORED_ATTRS = /* @__PURE__ */ new Set([
  "data-state-wired",
  "data-state-on-change-wired"
]);
function isStateAttr(name) {
  if (IGNORED_ATTRS.has(name)) return false;
  for (const prefix of STATE_ATTR_PREFIXES) {
    if (name.startsWith(prefix)) return true;
  }
  return false;
}
function getAllAttrNames(node) {
  if ("getAttributeNames" in node && typeof node.getAttributeNames === "function") {
    return node.getAttributeNames();
  }
  return Object.keys(node.props ?? {});
}
function getStateAttrs(node) {
  const out = {};
  for (const name of getAllAttrNames(node)) {
    if (!isStateAttr(name)) continue;
    const raw = readAttr(node, name);
    if (raw === null) continue;
    try {
      out[name] = JSON.parse(raw);
    } catch {
      out[name] = raw;
    }
  }
  return out;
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
