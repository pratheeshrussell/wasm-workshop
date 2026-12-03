# Lab 05: Step-by-Step Walkthrough

## 1. Convert `.wat` to `.wasm`
```bash
wasm-tools parse add.wat -o add.wasm
ls -lh add.wasm
# ~41 bytes
```

## 2. Run with the Go Host (`wazero`)
```bash
go run main.go
```
Expected output:
```
🎉 Successfully executed add.wasm via Go host (wazero)!
👉 Input: 10, 32
👉 Output (10 + 32) = 42
```

## 3. Inspect the Binary with `wasm-tools`
```bash
# Disassemble back to text
wasm-tools print add.wasm

# Inspect low-level binary sections (Type, Function, Export, Code)
wasm-tools dump add.wasm
```

## 4. Compare with Go-Compiled Wasm (`wasm/math.go`)
```bash
cd wasm
GOOS=wasip1 GOARCH=wasm go build -buildmode=c-shared -o math.wasm math.go
ls -lh ../add.wasm math.wasm
wasm-objdump -x -j Export math.wasm
```
Notice `add.wasm` is ~41 bytes while `math.wasm` is ~1.5MB+ because Go bundles its runtime (GC, goroutine scheduler, memory allocator).

> `math.go` uses `//go:wasmexport Add`; the standard Go compiler ignores the older `//export` directive.
> `-buildmode=c-shared` produces a WASI *reactor* (`_initialize` + `Add`) instead of a *command* (`_start`).
