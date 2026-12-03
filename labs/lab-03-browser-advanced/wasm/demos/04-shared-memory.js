// Concept 4: Shared Wasm Memory Across Web Workers (`SharedArrayBuffer` + Atomics)

const NUM_WORKERS = 4;
const ITERATIONS_PER_WORKER = 50000;
const EXPECTED_TOTAL = NUM_WORKERS * ITERATIONS_PER_WORKER; // 200,000

export async function initSharedMemoryDemo() {
  try {
    // 1 shared linear memory (shared: true -> backed by SharedArrayBuffer)
    const sharedMemory = new WebAssembly.Memory({
      initial: 2,
      maximum: 10,
      shared: true,
    });
    const sharedBytes = await fetch("./build/shared.wasm").then((r) =>
      r.arrayBuffer()
    );
    const sharedWasmModule = await WebAssembly.compile(sharedBytes);

    return { sharedMemory, sharedWasmModule };
  } catch (err) {
    console.warn("Shared WebAssembly.Memory unavailable:", err);
    return { sharedMemory: null, sharedWasmModule: null };
  }
}

export async function runSharedCounterDemo(sharedState, useAtomics) {
  const { sharedMemory, sharedWasmModule } = sharedState;
  const counterBox = document.getElementById("sharedCounterBox");
  const counterValueEl = document.getElementById("sharedCounterValue");
  const resultNode = document.querySelector(".result-3");

  if (!sharedMemory || !sharedWasmModule) {
    resultNode.innerHTML =
      `<span class="text-danger">Shared memory needs COOP/COEP headers — start the server with <code>npm start</code>.</span>`;
    return;
  }

  // Reset memory[0] to 0 before starting all 4 workers
  const sharedI32 = new Int32Array(sharedMemory.buffer);
  Atomics.store(sharedI32, 0, 0);

  console.group();
  console.log("shared memory", sharedMemory);
  console.groupEnd();

  counterBox.className = "dom-target-box bg-light";
  counterValueEl.textContent = "Running...";
  resultNode.innerHTML = `Spawning ${NUM_WORKERS} Web Workers sharing 1 <code>WebAssembly.Memory</code>...`;

  const t0 = performance.now();

  // Launch 4 workers in parallel — all handed the exact same `sharedMemory`
  await Promise.all(
    Array.from({ length: NUM_WORKERS }, () => {
      return new Promise((resolve, reject) => {
        const worker = new Worker("./worker-shared.js");
        worker.onmessage = (e) => {
          worker.terminate();
          if (e.data.ok) resolve();
          else reject(new Error(e.data.error));
        };
        worker.postMessage({
          wasmModule: sharedWasmModule,
          sharedMemory,
          iterations: ITERATIONS_PER_WORKER,
          useAtomics,
        });
      });
    })
  );

  const elapsed = (performance.now() - t0).toFixed(0);

  // Main Thread reads the final number straight from shared memory (no postMessage return value!)
  const finalValue = Atomics.load(sharedI32, 0);
  const lost = EXPECTED_TOTAL - finalValue;

  counterValueEl.textContent = `${finalValue.toLocaleString()} / ${EXPECTED_TOTAL.toLocaleString()}`;

  if (useAtomics) {
    counterBox.className = "dom-target-box box-updated";
    resultNode.innerHTML =
      `<div><strong>Exact match! 0 lost updates</strong> (${elapsed} ms)</div>` +
      `<div class="small text-muted mt-1">Wasm <code>atomic.add</code> locked each increment so workers never overwrote each other.</div>`;
  } else {
    counterBox.className = "dom-target-box box-race";
    resultNode.innerHTML =
      `<div class="text-danger"><strong>Data race! Lost ${lost.toLocaleString()} updates</strong> (${elapsed} ms)</div>` +
      `<div class="small text-muted mt-1">Normal <code>load + store</code> let workers read stale values and overwrite each other.</div>`;
  }
}
