// Concept 3: Offloading Heavy Wasm to Web Workers (Main Thread vs. Worker)

let heavyWorker = null;

export function runHeavyMainThread(mainWasmInstance) {
  if (!mainWasmInstance) return;
  const limit = parseInt(document.getElementById("primeLimit").value, 10);
  const resultNode = document.querySelector(".result-2");
  resultNode.innerHTML =
    `<span class="text-danger">⏳ Running synchronous Wasm on Main Thread... Notice the UI animation is FROZEN!</span>`;

  // Allow browser one paint frame to show message before blocking main thread
  setTimeout(() => {
    const t0 = performance.now();
    const primes = mainWasmInstance.exports.countPrimesUpTo(limit);
    const elapsed = (performance.now() - t0).toFixed(1);

    resultNode.innerHTML =
      `<div><span class="badge bg-danger me-1">Main Thread</span> Found <strong>${primes.toLocaleString()}</strong> primes up to ${limit.toLocaleString()} in <strong>${elapsed} ms</strong></div>` +
      `<div class="small text-danger mt-1">⚠️ Notice how the 60 FPS animation bar and "Test UI Click" button froze for ${elapsed} ms!</div>`;
  }, 30);
}

export function runHeavyWebWorker(mainWasmModule) {
  if (!mainWasmModule) return;
  const limit = parseInt(document.getElementById("primeLimit").value, 10);
  const resultNode = document.querySelector(".result-2");

  if (!heavyWorker) {
    heavyWorker = new Worker("./worker-heavy.js");
  }

  resultNode.innerHTML =
    `<span class="text-success">⚙️ Computing in background Web Worker... Notice the 60 FPS animation &amp; buttons stay 100% responsive!</span>`;

  heavyWorker.onmessage = (e) => {
    if (e.data.ok) {
      resultNode.innerHTML =
        `<div><span class="badge bg-success me-1">Web Worker</span> Found <strong>${e.data.primesCount.toLocaleString()}</strong> primes up to ${e.data.limit.toLocaleString()} in <strong>${e.data.elapsedMs} ms</strong></div>` +
        `<div class="small text-success mt-1">✅ Sent compiled <code>WebAssembly.Module</code> to Worker via <code>postMessage</code> — zero main-thread blocking!</div>`;
    } else {
      resultNode.innerHTML = `<span class="text-danger">Worker Error: ${e.data.error}</span>`;
    }
  };

  // Structured-clone the compiled WebAssembly.Module to the Worker
  heavyWorker.postMessage({
    wasmModule: mainWasmModule,
    limit,
  });
}
