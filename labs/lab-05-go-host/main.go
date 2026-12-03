package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/tetratelabs/wazero"
)

func main() {
	ctx := context.Background()

	// Read the compiled .wasm binary.
	// Note: wazero only accepts the binary format — convert .wat first with wasm-tools/wat2wasm.
	filePath := "add.wasm"
	wasmBytes, err := os.ReadFile(filePath)
	if err != nil {
		log.Fatalf("failed to read %s: %v\nRun: wasm-tools parse add.wat -o add.wasm", filePath, err)
	}

	// 1. Create a new WebAssembly Runtime (pure Go, zero CGO).
	r := wazero.NewRuntime(ctx)
	defer r.Close(ctx)

	// 2. Compile the WebAssembly module.
	compiled, err := r.CompileModule(ctx, wasmBytes)
	if err != nil {
		log.Fatalf("failed to compile module: %v", err)
	}

	// 3. Instantiate the module in the runtime.
	mod, err := r.InstantiateModule(ctx, compiled, wazero.NewModuleConfig())
	if err != nil {
		log.Fatalf("failed to instantiate module: %v", err)
	}

	// 4. Get the exported function "add".
	addFunc := mod.ExportedFunction("add")
	if addFunc == nil {
		log.Fatalf("exported function 'add' not found")
	}

	// 5. Invoke the function: add(10, 32)
	results, err := addFunc.Call(ctx, 10, 32)
	if err != nil {
		log.Fatalf("failed to call add: %v", err)
	}

	fmt.Printf("🎉 Successfully executed %s via Go host (wazero)!\n", filePath)
	fmt.Printf("👉 Input: 10, 32\n")
	fmt.Printf("👉 Output (10 + 32) = %d\n", results[0])
}
