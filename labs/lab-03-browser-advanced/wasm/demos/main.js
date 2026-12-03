// Entry point: starts UI helpers, compiles/instantiates Wasm modules, and wires HTML handlers

import {
  startHeartbeatAnimation,
  incrementUiTestClick,
  updateCoiStatusBadge,
} from "./ui-helpers.js";
import {
  setBoxText,
  runSaveElement,
  runUpdateSavedElement,
} from "./01-externref.js";
import {
  initShapeTable,
  selectShapeSlot,
  callShapeWasmIndirect,
  callShapeJSDirect,
} from "./02-function-table.js";
import { runHeavyMainThread, runHeavyWebWorker } from "./03-web-workers.js";
import {
  initSharedMemoryDemo,
  runSharedCounterDemo,
} from "./04-shared-memory.js";

// 1. Start non-Wasm UI helpers immediately
startHeartbeatAnimation();
updateCoiStatusBadge();

// 2. Compile & instantiate main.wasm (Reference Types + Function Table + Heavy Primes)
const mainBytes = await fetch("./build/main.wasm").then((r) => r.arrayBuffer());
const mainWasmModule = await WebAssembly.compile(mainBytes);
const mainWasmInstance = await WebAssembly.instantiate(mainWasmModule, {
  env: {
    setBoxText,
  },
});

// Inspect exports & the exported WebAssembly.Table in DevTools Console
const { table } = mainWasmInstance.exports;
console.group("main.wasm — Exports & Function Table");
console.log(
  "Exports (notice squareArea / triangleArea / circleArea are private):",
  Object.keys(mainWasmInstance.exports)
);
console.log("WebAssembly.Table:", table);
console.table(
  Array.from({ length: table.length }, (_, slot) => {
    const entry = table.get(slot);
    return { slot, entry: entry ? String(entry) : null, callable: typeof entry === "function" };
  })
);
console.groupEnd();

// 3. Initialize Shared Wasm Memory + shared.wasm
const sharedState = await initSharedMemoryDemo();

// 4. Expose handlers (and wasmTable for live Console experiments)
Object.assign(window, {
  wasmTable: table,
  incrementUiTestClick,
  runSaveElement: () => runSaveElement(mainWasmInstance),
  runUpdateSavedElement: () => runUpdateSavedElement(mainWasmInstance),
  selectShapeSlot: (shapeId) => selectShapeSlot(mainWasmInstance, shapeId),
  callShapeWasmIndirect: () => callShapeWasmIndirect(mainWasmInstance),
  callShapeJSDirect: () => callShapeJSDirect(mainWasmInstance),
  runHeavyMainThread: () => runHeavyMainThread(mainWasmInstance),
  runHeavyWebWorker: () => runHeavyWebWorker(mainWasmModule),
  runSharedCounterDemo: (useAtomics) =>
    runSharedCounterDemo(sharedState, useAtomics),
});

initShapeTable(mainWasmInstance);
