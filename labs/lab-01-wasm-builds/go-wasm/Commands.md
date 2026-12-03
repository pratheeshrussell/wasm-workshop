# Build wasm

> `math.go` uses `//go:wasmexport Add` (Go 1.24+). The standard Go compiler ignores the
> older `//export` directive, so a binary built from it will **not** export `Add`.

## With Go compiler
Notes:
- `GOOS=wasip1` targets WASI; `GOOS=js` targets the Go JavaScript/Wasm environment.
- For `wasip1`, use `-buildmode=c-shared` to build a *reactor* module (exports `_initialize` + `Add`).
  The default build mode produces a *command* module (`_start`), which exits after `main()` returns,
  so exported functions can't be called afterwards.
- For `js` you need to copy `wasm_exec.js` from `"$(go env GOROOT)/lib/wasm/wasm_exec.js"` to the project folder.

```bash
GOOS=wasip1 GOARCH=wasm go build -buildmode=c-shared -trimpath -ldflags="-s -w" -o math.wasm math.go

#or for js

GOOS=js GOARCH=wasm go build -trimpath -ldflags="-s -w" -o math.wasm math.go
```

## With tinyGo compiler

```bash
tinygo build -no-debug -target wasip1 -o math-tg.wasm math.go 

# or
tinygo build -no-debug -target=wasm -o math-tg.wasm math.go
```

## Verify the export

```bash
wasm-objdump -x -j Export math.wasm
# Export[3]:
#  - func[...] <_rt0_wasm_wasip1_lib> -> "_initialize"
#  - func[...] <Add> -> "Add"
#  - memory[0] -> "memory"
```
