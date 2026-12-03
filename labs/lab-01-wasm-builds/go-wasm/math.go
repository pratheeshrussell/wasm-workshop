package main

// Add exported function that performs 32-bit integer addition.
//
// Exporting a function to the Wasm host:
//   - Standard Go (1.24+): use `//go:wasmexport <name>`.
//     The older `//export` directive is a cgo/TinyGo-only directive and is
//     silently IGNORED by the standard Go compiler (no "Add" export is produced).
//   - TinyGo: supports both `//go:wasmexport` and the legacy `//export`.
//
//go:wasmexport Add
func Add(a, b int32) int32 {
	return a + b
}

func main() {
	// A main function is required by the Go compiler, but our Add function
	// is the export we want to inspect and test.
}
