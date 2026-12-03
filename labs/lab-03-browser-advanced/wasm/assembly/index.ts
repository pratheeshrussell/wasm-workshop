// ============================================================================
// Lab 03 (Part A): Reference Types (`externref`), Function Table (`call_indirect`) & CPU Workloads
// Compiled with: --enable reference-types --exportTable
// ============================================================================

// ----------------------------------------------------------------------------
// 1. External References (`externref`) — Holding a DOM Element in Wasm
// ----------------------------------------------------------------------------
// Normally, Wasm only works with numbers (i32, f64, ...).
// With `externref`, JS can hand a real DOM element (or any JS object) to Wasm.
// Wasm treats it as an opaque handle:
//   - Wasm CAN store it and pass it back to JS.
//   - Wasm CANNOT inspect or edit its properties directly (it calls a JS helper).

@external("env", "setBoxText")
declare function setBoxText(element: externref, count: i32): void;

// A Wasm global holding a direct reference to a DOM element!
// In .wat this compiles to: (global $savedElement (mut externref) (ref.null extern))
let savedElement: externref = null;
let updateCount: i32 = 0;

// Step 1: Store a real DOM element inside Wasm (no ID map, no copying)
export function saveElement(element: externref): void {
  savedElement = element;
  updateCount = 0;
}

// Return the stored element so JS can prove it is the exact same object (`===`)
export function getSavedElement(): externref {
  return savedElement;
}

// Step 2: Wasm increments its counter and passes its saved element back to JS
export function updateSavedElement(): i32 {
  updateCount += 1;
  setBoxText(savedElement, updateCount);
  return updateCount;
}

// ----------------------------------------------------------------------------
// 2. Function Table & Indirect Calls (`funcref` / `call_indirect`)
// ----------------------------------------------------------------------------
// Notice: squareArea, triangleArea, and circleArea are PRIVATE (not exported!).
// Because we read `.index` below, AssemblyScript automatically creates a
// WebAssembly.Table (exported via `"exportTable": true` in asconfig.json):
//   Slot 0: null (reserved empty slot — calling it safely traps!)
//   Slot 1: squareArea    (size * size)
//   Slot 2: triangleArea  (0.5 * size * size)
//   Slot 3: circleArea    (3.14 * size * size)
// Open `build/main.wat` to see `(table $0 4 funcref)` and `(elem ...)`.

function squareArea(size: f64): f64 {
  return size * size;
}

function triangleArea(size: f64): f64 {
  return 0.5 * size * size;
}

function circleArea(size: f64): f64 {
  return 3.14 * size * size;
}

// Returns the table slot for each shape (0 = empty/null, 1 = Square, 2 = Triangle, 3 = Circle)
export function getShapeSlot(shapeId: i32): u32 {
  if (shapeId == 1) return squareArea.index;
  if (shapeId == 2) return triangleArea.index;
  if (shapeId == 3) return circleArea.index;
  return 0;
}

// Polymorphic dispatch (like shape.area()): Wasm doesn't hardcode the shape —
// it looks up `table[slot]` at runtime and invokes it via `call_indirect`.
export function getShapeArea(slot: u32, size: f64): f64 {
  return call_indirect<f64>(slot, size);
}

// ----------------------------------------------------------------------------
// 3. Heavy Synchronous Computation (Main Thread vs. Web Worker Offloading)
// ----------------------------------------------------------------------------
// Counts prime numbers up to `limit` using trial division.
// Synchronous Wasm blocks whichever thread runs it — freezing the browser UI
// if called on the main thread, or running smoothly in a Web Worker.
export function countPrimesUpTo(limit: i32): i32 {
  if (limit < 2) return 0;
  let count: i32 = 1; // 2 is prime

  for (let n: i32 = 3; n <= limit; n += 2) {
    let isPrime: bool = true;
    for (let div: i32 = 3; div * div <= n; div += 2) {
      if (n % div == 0) {
        isPrime = false;
        break;
      }
    }
    if (isPrime) {
      count += 1;
    }
  }
  return count;
}
