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
function isEachItemFieldId(id) {
  return id.startsWith(EACH_FIELD_PREFIX);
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
function makeTemplateEachItem() {
  const feEachItem = (key) => {
    if (key === void 0) return void 0;
    const field = {
      __kind: "eachField",
      __id: `__each-item__:__KEY__:${String(key)}`,
      __eachItemKey: "__KEY__",
      __field: String(key),
      __index: -1,
      get: () => void 0,
      untrack: () => void 0,
      subscribe: () => () => {
      }
    };
    return field;
  };
  Object.assign(feEachItem, {
    __kind: "feEachItem",
    __eachItemKey: "__KEY__",
    __index: -1
  });
  return feEachItem;
}

export {
  makeEachItem,
  makeTemplateEachItem,
  EACH_FIELD_PREFIX,
  parseEachFieldId,
  isEachItemFieldId
};
