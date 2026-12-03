// Entry point: registers host imports, loads Wasm, and wires UI button handlers

import { callAdd } from "./01-numbers.js";
import { callGreet } from "./02-strings.js";
import { registerHostImports, callTriggerImport } from "./03-imports.js";
import { callIncrement, callResetCounter } from "./04-globals.js";
import { callSumMemory } from "./05-linear-memory.js";
import { updateMemoryStats, callGrowMemory } from "./06-memory-growth.js";

// 1. Register host imports on globalThis BEFORE loading build/release.js
registerHostImports();

// 2. Load compiled AssemblyScript module
const wasm = await import("../build/release.js");
console.log("Wasm Linear Memory:", wasm.memory.buffer);

window.wasmObj = wasm;
console.log("Wasm object: window.wasmObj");

// 3. Expose button handlers for index.html
Object.assign(window, {
  callAdd: () => callAdd(wasm),
  callGreet: () => callGreet(wasm),
  callTriggerImport: () => callTriggerImport(wasm),
  callIncrement: () => callIncrement(wasm),
  callResetCounter: () => callResetCounter(wasm),
  callSumMemory: () => callSumMemory(wasm),
  callGrowMemory: () => callGrowMemory(wasm),
});

updateMemoryStats(wasm);
