# Lab 05: Wasm Outside the Browser (Go Host / `wazero`)

Teaser lab for running `.wasm` outside the browser using a pure Go host (`wazero`).

## What's Inside

- `add.wat` / `add.wasm` — Minimal hand-written Wasm module.
- `main.go` — Pure Go Wasm host using `wazero` (no CGO) that loads and calls `add.wasm`.
- `wasm/math.go` — Go-compiled Wasm for comparing binary sizes.

For step-by-step inspection commands, see [WALKTHROUGH.md](./WALKTHROUGH.md).

## Run

```bash
cd labs/lab-05-go-host
wasm-tools parse add.wat -o add.wasm
go run main.go
```
