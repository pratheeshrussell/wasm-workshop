# Build wasm

## With Cargo

Note: 
- `wasm32-unknown-unknown` targets a freestanding WebAssembly environment (no OS runtime, minimal binary size, ideal for browsers and embedding).
- `wasm32-wasip1` targets the WebAssembly System Interface (WASI preview 1), compatible with runtimes like Wasmtime, Wasmer, and Wazero.

```bash
# Build for freestanding WebAssembly
cargo build --target wasm32-unknown-unknown --release

# Resulting binary:
# target/wasm32-unknown-unknown/release/rust_wasm.wasm

# Or build for WASI (preview 1)
cargo build --target wasm32-wasip1 --release

# Resulting binary:
# target/wasm32-wasip1/release/rust_wasm.wasm
```

---

## With rustc directly (no Cargo required)

```bash
# Freestanding target (outputs directly to math.wasm)
rustc --target wasm32-unknown-unknown -O --crate-type=cdylib src/lib.rs -o math.wasm

# More optimized
rustc --target wasm32-unknown-unknown -C opt-level=z -C lto -C codegen-units=1  -C panic=abort -C strip=symbols --crate-type=cdylib src/lib.rs -o math.wasm

# Or WASI target
rustc --target wasm32-wasip1 -O --crate-type=cdylib src/lib.rs -o math.wasm
```

---

## Inspecting the generated Wasm binary

```bash
# Dump bytecode sections
wasm-tools dump math.wasm

# Disassemble into WebAssembly Text format (.wat)
wasm-tools print math.wasm
```
