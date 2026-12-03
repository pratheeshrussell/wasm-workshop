// ============================================================================
// Lab 03 (Part B): Shared Wasm Memory Across Web Workers & Wasm Atomics
// Compiled with: --importMemory --sharedMemory --enable threads
// ============================================================================
// In build/shared.wat, notice the shared memory import:
//   (import "env" "memory" (memory $0 2 10 shared))
// All 4 Web Workers receive the EXACT SAME WebAssembly.Memory (SharedArrayBuffer)
// and increment the same 32-bit counter stored at byte offset 0.

// 1. Unsafe Increment (Data Race!)
// Standard load + store is NOT atomic: workers read stale values and overwrite each other.
export function incrementUnsafe(iterations: i32): void {
  for (let i: i32 = 0; i < iterations; i++) {
    let current = load<i32>(0);
    // Tiny pause between load and store so the 4 workers visibly overlap
    for (let spin: i32 = 0; spin < 25; spin++) {
      store<i32>(4, current + spin);
    }
    store<i32>(0, current + 1);
  }
}

// 2. Atomic Increment (Thread-Safe!)
// Compiles to `i32.atomic.rmw.add` — locks the memory address during add so zero updates are lost.
export function incrementAtomic(iterations: i32): void {
  for (let i: i32 = 0; i < iterations; i++) {
    atomic.add<i32>(0, 1);

    // Same tiny work loop as incrementUnsafe for a fair comparison
    for (let spin: i32 = 0; spin < 25; spin++) {
      store<i32>(4, i + spin);
    }
  }
}
