// Concept 3: Host Imports — Wasm calling JS functions via env.*

// Must be registered on globalThis BEFORE release.js instantiates the Wasm module
export function registerHostImports() {
  globalThis.logFromWasm = function (code) {
    const resultNode = document.querySelector(".wasm-result.result-3");
    resultNode.innerText = `JS received code: ${code} at ${new Date().toLocaleTimeString()}`;
  };

  // Example: host can also pass a WebAssembly.Global into Wasm
  globalThis.jsValue = new WebAssembly.Global({ value: "i32", mutable: true }, 42);
}

export function callTriggerImport(wasm) {
  const code = parseInt(document.getElementById("importCode").value, 10) || 0;
  wasm.triggerImport(code);
}
