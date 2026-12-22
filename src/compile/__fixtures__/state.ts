// src/compile/__fixtures__/state.ts
// Re-exports the FE primitives so fixture .state.ts files can import from a
// relative path — avoids needing @onewhoknows/state in node_modules for
// self-tests.

export { signal } from '../../fe/signal.ts'
export { computed } from '../../fe/computed.ts'
export { eventListener } from '../../fe/eventListener.ts'
