# Lab 03: Concept Details

## 1. External References (`externref`)
- Compiled with `--enable reference-types` ([wasm/assembly/index.ts](./wasm/assembly/index.ts)).
- Normally, Wasm only works with numbers. With `externref`, JS can pass a real DOM element (or any JS object) into Wasm as an opaque handle — no copying or JS ID lookup map required.
- Wasm stores the `<div>` in a module global (`let savedElement: externref = null`), proves exact object identity (`getSavedElement() === box`), and later passes that saved handle back to an imported JS helper (`setBoxText`) to update the DOM.

## 2. WebAssembly Table & Indirect Calls (`funcref` / `call_indirect`)
- Compiled with `--exportTable` ([wasm/assembly/index.ts](./wasm/assembly/index.ts), inspect `(table)` and `(elem)` in `wasm/build/main.wat`).
- `squareArea`, `triangleArea`, and `circleArea` are **private** inside Wasm (not exported). Reading `.index` places them into slots `1–3` of a `WebAssembly.Table` (leaving slot `0` as `null`).
- Demonstrates polymorphic `shape.area()` dispatch inside Wasm via `call_indirect`, safe trapping on empty slot `0`, and direct host calls via `table.get(slot)(size)`.

## 3. Offloading Heavy Wasm to Web Workers
- Demonstrates why synchronous Wasm execution on the Main Thread freezes UI animations (60 FPS heartbeat bar) and input events during CPU-heavy workloads (`countPrimesUpTo(N)`).
- Compiles the `.wasm` module once (`WebAssembly.compile`) and transfers the `WebAssembly.Module` via `postMessage` to a dedicated Web Worker ([wasm/worker-heavy.js](./wasm/worker-heavy.js)).

## 4. Shared Wasm Memory (`SharedArrayBuffer` & Wasm Atomics)
- Compiled with `--importMemory --sharedMemory --initialMemory 2 --maximumMemory 10 --enable threads` ([wasm/assembly/shared.ts](./wasm/assembly/shared.ts)).
- Creates a single shared `new WebAssembly.Memory({ initial: 2, maximum: 10, shared: true })` backed by a `SharedArrayBuffer` and passes it to **4 parallel Web Workers** ([wasm/worker-shared.js](./wasm/worker-shared.js)).
- All 4 workers increment the same counter at `memory[0]` 50,000 times each (expected `200,000`): normal `load`/`store` loses updates to a data race, while Wasm `atomic.add<i32>` hits `200,000` with zero lost updates.
- Requires Cross-Origin Isolation headers (`Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`), served automatically by [wasm/server.mjs](./wasm/server.mjs).
