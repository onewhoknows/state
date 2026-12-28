// src/fe/isStateValue.ts
function isStateValue(val) {
  return val !== null && (typeof val === "object" || typeof val === "function");
}

export {
  isStateValue
};
