# Lab 02: Browser WebAssembly Basics

Interactive browser demo of core WebAssembly MVP concepts using AssemblyScript and vanilla JS.

## What's Inside

- `wasm/assembly/index.ts` — AssemblyScript Wasm exports.
- `wasm/demos/` — Per-concept JS host files (`01-numbers.js` through `06-memory-growth.js`, wired by `main.js`).
- `wasm/build/release.js` — Auto-generated AssemblyScript glue (inspect `__lowerString` / `__liftString`).

1. **Numbers (Arithmetic)** — `add(i32, i32): i32` (`demos/01-numbers.js`).
2. **Strings & Memory** — Lowering/lifting strings across linear memory (`demos/02-strings.js`).
3. **Host Imports** — Calling JS from Wasm (`demos/03-imports.js`).
4. **Globals (Module State)** — Persistent `WebAssembly.Global` counter (`demos/04-globals.js`).
5. **Linear Memory** — JS writes bytes to `memory.buffer`; Wasm reads via `load<u8>` (`demos/05-linear-memory.js`).
6. **Memory Growth & Detachment** — `memory.grow()` (+64KB pages) and detached `ArrayBuffer` handling (`demos/06-memory-growth.js`).

## Run

```bash
cd labs/lab-02-browser-basic/wasm
npm install
npm run asbuild
npm test
http-server -p 8080
```

Open `http://localhost:8080`.
