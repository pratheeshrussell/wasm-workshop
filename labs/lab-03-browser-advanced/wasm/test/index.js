import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { Worker } from "node:worker_threads";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mainWasmPath = path.join(__dirname, "../build/main.wasm");
const sharedWasmPath = path.join(__dirname, "../build/shared.wasm");

test("Concept 1: External References (externref)", async () => {
  const bytes = fs.readFileSync(mainWasmPath);
  let lastElement = null;
  let lastCount = 0;

  const { instance } = await WebAssembly.instantiate(bytes, {
    env: {
      setBoxText(element, count) {
        lastElement = element;
        lastCount = count;
      },
    },
  });

  // Step 1: Store a DOM-like object inside Wasm and verify exact identity (===)
  const fakeBox = { id: "targetBox", tagName: "DIV" };
  instance.exports.saveElement(fakeBox);

  const retrievedRef = instance.exports.getSavedElement();
  assert.strictEqual(
    retrievedRef,
    fakeBox,
    "externref stored in Wasm global must preserve exact JS object identity (===)"
  );

  // Step 2: Call updateSavedElement() with no arguments — Wasm passes its stored externref back
  assert.strictEqual(instance.exports.updateSavedElement(), 1);
  assert.strictEqual(lastElement, fakeBox);
  assert.strictEqual(lastCount, 1);

  assert.strictEqual(instance.exports.updateSavedElement(), 2);
  assert.strictEqual(lastElement, fakeBox);
  assert.strictEqual(lastCount, 2);
});

test("Concept 2: Function Table & Indirect Calls (shape.area)", async () => {
  const bytes = fs.readFileSync(mainWasmPath);
  const { instance } = await WebAssembly.instantiate(bytes, {
    env: {
      setBoxText() {},
    },
  });

  const { table, getShapeSlot, getShapeArea } = instance.exports;
  assert.ok(table instanceof WebAssembly.Table, "table export must be a WebAssembly.Table");
  assert.strictEqual(table.length, 4);

  // Shape area functions are private (not exported directly!)
  assert.strictEqual(instance.exports.squareArea, undefined);
  assert.strictEqual(instance.exports.triangleArea, undefined);
  assert.strictEqual(instance.exports.circleArea, undefined);

  const emptySlot = getShapeSlot(0);
  const squareSlot = getShapeSlot(1);
  const triangleSlot = getShapeSlot(2);
  const circleSlot = getShapeSlot(3);

  // Wasm call_indirect dispatch
  assert.strictEqual(getShapeArea(squareSlot, 10), 100);
  assert.strictEqual(getShapeArea(triangleSlot, 10), 50);
  assert.strictEqual(getShapeArea(circleSlot, 10), 314);

  // Empty slot 0 is null and safely traps on call_indirect
  assert.strictEqual(table.get(emptySlot), null);
  assert.throws(() => getShapeArea(emptySlot, 10), WebAssembly.RuntimeError);

  // JS direct invocation via table.get(slot)(size)
  assert.strictEqual(table.get(squareSlot)(10), 100);
  assert.strictEqual(table.get(triangleSlot)(10), 50);
  assert.strictEqual(table.get(circleSlot)(10), 314);
});

test("Concept 3: Synchronous Prime Counting Workload", async () => {
  const bytes = fs.readFileSync(mainWasmPath);
  const { instance } = await WebAssembly.instantiate(bytes, {
    env: {
      setBoxText() {},
    },
  });

  // Number of primes <= 10,000 is 1,229
  assert.strictEqual(instance.exports.countPrimesUpTo(10000), 1229);
});

test("Concept 4: Shared Wasm Memory Across Multiple Workers with Atomics", async () => {
  const sharedBytes = fs.readFileSync(sharedWasmPath);
  const sharedModule = await WebAssembly.compile(sharedBytes);
  const sharedMemory = new WebAssembly.Memory({
    initial: 2,
    maximum: 10,
    shared: true,
  });

  assert.ok(
    sharedMemory.buffer instanceof SharedArrayBuffer,
    "Shared WebAssembly.Memory must be backed by a SharedArrayBuffer"
  );

  const NUM_WORKERS = 4;
  const ITERATIONS = 25000;

  const workerCode = `
    import { parentPort, workerData } from "node:worker_threads";
    const { wasmModule, sharedMemory, iterations } = workerData;
    const instance = await WebAssembly.instantiate(wasmModule, {
      env: { memory: sharedMemory }
    });
    instance.exports.incrementAtomic(iterations);
    parentPort.postMessage({ done: true });
  `;

  await Promise.all(
    Array.from({ length: NUM_WORKERS }, () => {
      return new Promise((resolve, reject) => {
        const w = new Worker(workerCode, {
          eval: true,
          workerData: {
            wasmModule: sharedModule,
            sharedMemory,
            iterations: ITERATIONS,
          },
        });
        w.on("message", resolve);
        w.on("error", reject);
      });
    })
  );

  const i32View = new Int32Array(sharedMemory.buffer);
  assert.strictEqual(
    Atomics.load(i32View, 0),
    NUM_WORKERS * ITERATIONS,
    "Atomic increments across 4 threads must have zero lost updates"
  );
});
