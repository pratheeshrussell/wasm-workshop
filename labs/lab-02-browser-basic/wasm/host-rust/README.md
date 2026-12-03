# Rust Host for WebAssembly Core Concepts

A standalone native host written in Rust using the **Wasmtime** runtime, demonstrating the same 6 WebAssembly core concepts as the browser demo, using the exact same compiled binary (`../build/release.wasm`).

## 🧪 Concepts Demonstrated

1. **Numbers (Arithmetic)**: Calling exported functions with primitive types (`add(i32, i32) -> i32`).
2. **Strings & Memory Lowering/Lifting**:
   - Calling `__new` to allocate memory in the AssemblyScript heap.
   - Writing UTF-16 code units directly into linear memory.
   - Calling `greet(ptr)` and decoding the returned UTF-16 string from linear memory.
3. **Host Imports**: Providing host closures (`env.logFromWasm` and `env.abort`) to the Wasm instance via `wasmtime::Linker`.
4. **Globals**: Reading and mutating exported `WebAssembly.Global` state (`counter`, `increment`, `resetCounter`).
5. **Linear Memory**:
   - Allocating a block in the Wasm heap with `__new` (and `__pin`/`__unpin` so the GC leaves it alone) instead of writing to a hard-coded address.
   - Writing raw bytes directly into Wasm memory (`memory.data_mut(&mut store)[ptr..]`) and having Wasm process them (`sumMemory`).
6. **Memory Growth & Pointer Safety**:
   - Calling `growMemory(1)` to dynamically add a 64KB page.
   - Illustrating how Rust's borrow checker models the detachment / pointer invalidation constraint: you cannot hold a reference to `memory.data(&store)` across a call that mutates/grows memory.
   - Writing and reading past the initial 64KB boundary (at offset `70,000`).

> Function tables (`WebAssembly.Table` / `call_indirect`) are covered in `lab-03-browser-advanced`.

## 🚀 How to Run

Build the Wasm module first (from `labs/lab-02-browser-basic/wasm`):

```bash
npm install
npm run asbuild
```

Then run the host:

```bash
cd host-rust
cargo run
```
