// Web Worker sharing a single WebAssembly.Memory (backed by SharedArrayBuffer)

self.onmessage = async (event) => {
  const { wasmModule, sharedMemory, iterations, useAtomics } = event.data;

  try {
    // Every worker instantiates shared.wasm with the SAME sharedMemory object
    const instance = await WebAssembly.instantiate(wasmModule, {
      env: { memory: sharedMemory },
    });

    if (useAtomics) {
      instance.exports.incrementAtomic(iterations);
    } else {
      instance.exports.incrementUnsafe(iterations);
    }

    self.postMessage({ ok: true });
  } catch (err) {
    self.postMessage({ ok: false, error: err.message || String(err) });
  }
};
