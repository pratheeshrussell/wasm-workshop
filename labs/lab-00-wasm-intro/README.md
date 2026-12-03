# Lab 00: WebAssembly Intro (`.wat` → `.wasm` in Browser)

Hand-written WebAssembly Text (`.wat`) compiled to `.wasm` and loaded in the browser with vanilla JS.

## What's Inside

- `wasm/add.wat` — Minimal Wasm module exporting `add`, `addAndLog`, and importing `env.logResult`.
- `index.js` — Loads `wasm/add.wasm` via `WebAssembly.instantiateStreaming` with an `importObject`.
- `index.html` — Buttons to invoke Wasm functions and inspect in browser DevTools.
- Detailed CLI commands: [wasm/Commands.md](./wasm/Commands.md).

## Run

```bash
cd labs/lab-00-wasm-intro/wasm
wat2wasm add.wat -o add.wasm

cd ..
http-server -p 8080
```

Open `http://localhost:8080`.
