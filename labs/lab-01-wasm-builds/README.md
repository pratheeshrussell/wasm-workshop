# Lab 01: Multi-Language Wasm Builds & Size Trade-offs

Compares compiling the same `add(a, b)` function to `.wasm` across different languages, compilers, and compression tools.

## What's Inside

- `simple-wasm/` — Hand-written `.wat` baseline ([Commands.md](./simple-wasm/Commands.md)).
- `asc-wasm/` — AssemblyScript build (`npm install && npm run asbuild`).
- `rust-wasm/` — Rust (`rustc` / `cargo`) standard vs. size-optimized builds ([Commands.md](./rust-wasm/Commands.md)).
- `go-wasm/` — Go vs. TinyGo builds ([Commands.md](./go-wasm/Commands.md)).
- `wasm-compression.md` — Shrinking binaries further with `wasm-opt`, `gzip`, and `brotli` ([wasm-compression.md](./wasm-compression.md)).

## Compare Sizes

```bash
cd labs/lab-01-wasm-builds
ls -lh simple-wasm/add.wasm asc-wasm/build/release.wasm rust-wasm/math.wasm go-wasm/math-tg.wasm go-wasm/math.wasm
```
