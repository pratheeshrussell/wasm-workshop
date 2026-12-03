import assert from "node:assert/strict";
import { it } from "node:test";

let lastLogged = 0;
globalThis.logFromWasm = (val) => {
  lastLogged = val;
};

const wasm = await import("../build/debug.js");

it("1. add numbers", () => {
  assert.equal(wasm.add(1, 2), 3);
});

it("2. strings and greet", () => {
  assert.equal(wasm.greet("WebAssembly"), "Hello, WebAssembly! (from Wasm)");
});

it("3. host imports", () => {
  wasm.triggerImport(42);
  assert.equal(lastLogged, 42);
});

it("4. globals and counter", () => {
  wasm.resetCounter();
  assert.equal(wasm.increment(), 1);
  assert.equal(wasm.increment(), 2);
  assert.equal(wasm.resetCounter(), 0);
});

it("5. linear memory", () => {
  const values = [5, 10, 15, 20];
  const ptr = wasm.alloc(values.length);
  try {
    const mem = new Uint8Array(wasm.memory.buffer);
    for (let i = 0; i < values.length; i++) {
      mem[ptr + i] = values[i];
    }
    const sum = wasm.sumMemory(ptr, values.length);
    assert.equal(sum, 50);
  } finally {
    wasm.free(ptr);
  }
});
