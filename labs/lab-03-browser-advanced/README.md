# Lab 03: Advanced Browser WebAssembly

Interactive browser lab covering Reference Types, Function Tables, Web Workers, and Shared Wasm Memory using AssemblyScript and vanilla JS.

## What's Inside

1. **Reference Types (`externref`)** — Handing a real DOM `<div>` directly to Wasm so Wasm can store it and pass it back to a JS helper.
2. **Function Table (`funcref` / `call_indirect`)** — Polymorphic `shape.area()` dispatch over private Wasm functions in a `WebAssembly.Table` (plus null-slot safety trap & JS `table.get()`).
3. **Web Workers** — Offloading heavy Wasm (`countPrimesUpTo`) to keep the UI at 60 FPS.
4. **Shared Wasm Memory & Atomics** — 4 Workers incrementing the same counter in 1 shared `WebAssembly.Memory` (data race vs. `atomic.add`).

For detailed explanations of each concept, see [CONCEPTS.md](./CONCEPTS.md).

## Run

> `npm start` runs `server.mjs` on port `8080` with the COOP/COEP headers required for `SharedArrayBuffer`.

```bash
cd labs/lab-03-browser-advanced/wasm
npm install
npm run asbuild
npm test
npm start
```

Open `http://localhost:8080`.
