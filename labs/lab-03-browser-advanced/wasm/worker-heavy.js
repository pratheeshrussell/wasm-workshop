// ============================================================================
// Dedicated Web Worker for Offloading Heavy Synchronous Wasm Workloads
// ============================================================================

let cachedInstance = null;

self.onmessage = async (event) => {
  const { wasmModule, limit } = event.data;

  try {
    const startTime = performance.now();

    // Instantiate the pre-compiled WebAssembly.Module received via postMessage
    // (Structured cloning a WebAssembly.Module avoids re-downloading & re-compiling!)
    if (!cachedInstance && wasmModule) {
      cachedInstance = await WebAssembly.instantiate(wasmModule, {
        env: {
          setBoxText: () => {},
        },
      });
    }

    const primesCount = cachedInstance.exports.countPrimesUpTo(limit);
    const elapsedMs = (performance.now() - startTime).toFixed(1);

    self.postMessage({
      ok: true,
      limit,
      primesCount,
      elapsedMs,
    });
  } catch (err) {
    self.postMessage({
      ok: false,
      error: err.message || String(err),
    });
  }
};
