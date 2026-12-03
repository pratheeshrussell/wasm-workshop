// Concept 1: External References (`externref`) — Holding a DOM Element in Wasm

// Host import: Wasm can't touch DOM properties directly,
// so Wasm calls this JS helper and hands back the stored `externref`.
export function setBoxText(element, count) {
  if (!element) return;
  element.classList.remove("box-saved");
  element.classList.add("box-updated");
  element.textContent = `Updated by Wasm ${count} ${count === 1 ? "time" : "times"}!`;
}

// Step 1: Pass a real DOM <div> directly into Wasm
export function runSaveElement(mainWasmInstance) {
  if (!mainWasmInstance) return;
  const box = document.getElementById("targetBox");

  mainWasmInstance.exports.saveElement(box);

  // Ask Wasm to return it to prove it's the exact same DOM node (not a copy)
  const fromWasm = mainWasmInstance.exports.getSavedElement();
  const isSameObject = fromWasm === box;

  box.classList.remove("box-updated");
  box.classList.add("box-saved");
  box.textContent = "Stored inside Wasm! Ready for Step 2.";

  document.getElementById("updateElementBtn").disabled = false;

  document.querySelector(".result-1").innerHTML =
    `<div>Wasm is now holding <code>#targetBox</code> in an <code>externref</code> global.</div>` +
    `<div class="small text-muted mt-1">Same DOM node? <code>getSavedElement() === box</code> → <strong>${isSameObject}</strong></div>`;
}

// Step 2: Tell Wasm to update the element it saved (notice: JS passes NO arguments!)
export function runUpdateSavedElement(mainWasmInstance) {
  if (!mainWasmInstance) return;
  const count = mainWasmInstance.exports.updateSavedElement();

  document.querySelector(".result-1").innerHTML =
    `<div>JS called <code>updateSavedElement()</code> with <strong>no arguments</strong>.</div>` +
    `<div class="small text-muted mt-1">Wasm passed its saved <code>externref</code> back to JS <code>setBoxText(el, ${count})</code>.</div>`;
}
