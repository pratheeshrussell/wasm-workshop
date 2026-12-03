// Concept 4: Globals (Module State) — WebAssembly.Global persisted across calls

export function callIncrement(wasm) {
  const count = wasm.increment();
  document.querySelector(".wasm-result.result-4").innerText = count;
}

export function callResetCounter(wasm) {
  const count = wasm.resetCounter();
  document.querySelector(".wasm-result.result-4").innerText = count;
}
