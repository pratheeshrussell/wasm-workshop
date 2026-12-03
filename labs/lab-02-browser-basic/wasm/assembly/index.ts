// The entry file of your WebAssembly module.

// 1. Numbers: Pure numeric computation
export function add(a: i32, b: i32): i32 {
  return a + b;
}

// 2. Strings: Text passing & memory abstraction
export function greet(name: string): string {
  return "Hello, " + name + "! (from Wasm)";
}

// 3. Imports: Calling JavaScript from WebAssembly
@external("env", "logFromWasm")
declare function logFromWasm(code: i32): void;

export function triggerImport(code: i32): void {
  logFromWasm(code);
}

// 4. Globals: Mutable state kept inside the Wasm module
export let counter: i32 = 0;

export function increment(): i32 {
  counter += 1;
  return counter;
}

export function resetCounter(): i32 {
  counter = 0;
  return counter;
}

// 5. Linear Memory: Allocating heap memory and reading raw bytes directly
export function alloc(size: usize): usize {
  return heap.alloc(size);
}

export function free(ptr: usize): void {
  heap.free(ptr);
}

export function sumMemory(offset: usize, length: i32): i32 {
  let total: i32 = 0;
  for (let i = 0; i < length; i++) {
    total += load<u8>(offset + i);
  }
  return total;
}

// 6. Memory Growth: Dynamic page allocation and bounds
export function getMemorySize(): i32 {
  return memory.size(); // Returns page count (1 page = 64KB = 65,536 bytes)
}

export function growMemory(pages: i32): i32 {
  return memory.grow(pages); // Returns previous page count, or -1 on failure
}

export function writeByteAt(offset: usize, value: u8): void {
  store<u8>(offset, value);
}

export function readByteAt(offset: usize): u8 {
  return load<u8>(offset);
}

