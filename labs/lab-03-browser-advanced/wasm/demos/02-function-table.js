// Concept 2: Function Table & Indirect Calls (`funcref` / `call_indirect`) — shape.area()

const SHAPES = [
  { id: 0, label: "Empty", icon: "∅", formula: "null" },
  { id: 1, label: "Square", icon: "⬜", formula: "s²" },
  { id: 2, label: "Triangle", icon: "🔺", formula: "½ s²" },
  { id: 3, label: "Circle", icon: "⚪", formula: "π r²" },
];

let selectedShapeId = 1; // Default to Square

function getSelectedSlot(mainWasmInstance) {
  return mainWasmInstance.exports.getShapeSlot(selectedShapeId);
}

// Render the visual 4-slot WebAssembly.Table strip
export function initShapeTable(mainWasmInstance) {
  if (!mainWasmInstance) return;
  const { table, getShapeSlot } = mainWasmInstance.exports;

  const sizeEl = document.getElementById("tableSize");
  if (sizeEl && table) sizeEl.textContent = table.length;

  const container = document.getElementById("tableSlotsContainer");
  if (!container) return;

  container.innerHTML = SHAPES.map((shape) => {
    const slot = getShapeSlot(shape.id);
    const active = shape.id === selectedShapeId ? "active" : "";
    const emptyClass = shape.id === 0 ? "table-slot-empty" : "";
    return `
      <div class="col-3">
        <button type="button"
          class="table-slot ${emptyClass} ${active} w-100"
          onclick="selectShapeSlot(${shape.id})">
          <div class="small text-muted">table[${slot}]</div>
          <div class="fw-bold">${shape.icon} ${shape.label}</div>
          <div class="small text-muted"><code>${shape.formula}</code></div>
        </button>
      </div>
    `;
  }).join("");
}

export function selectShapeSlot(mainWasmInstance, shapeId) {
  selectedShapeId = shapeId;
  initShapeTable(mainWasmInstance);
}

// 1. Wasm calls table[slot] dynamically via `call_indirect`
export function callShapeWasmIndirect(mainWasmInstance) {
  if (!mainWasmInstance) return;
  const shape = SHAPES[selectedShapeId];
  const slot = getSelectedSlot(mainWasmInstance);
  const size = parseFloat(document.getElementById("shapeSize").value) || 0;

  try {
    const area = mainWasmInstance.exports.getShapeArea(slot, size);
    document.querySelector(".result-table").innerHTML =
      `<div>Wasm <code>call_indirect</code> → <code>table[${slot}]</code> (${shape.label}, size ${size}) = <strong>${Number(area.toFixed(2))}</strong></div>` +
      `<div class="small text-muted mt-1">Wasm ran a <strong>private</strong> function dynamically — no <code>if/else</code>, no export!</div>`;
  } catch (err) {
    document.querySelector(".result-table").innerHTML =
      `<div class="text-danger">Wasm safely trapped on <code>table[${slot}]</code>!</div>` +
      `<div class="small text-muted mt-1">${err.message} (Slot 0 is <code>null</code> — Wasm prevents invalid jumps)</div>`;
  }
}

// 2. JS pulls the private function out of the exported table via `table.get(slot)`
export function callShapeJSDirect(mainWasmInstance) {
  if (!mainWasmInstance) return;
  const shape = SHAPES[selectedShapeId];
  const slot = getSelectedSlot(mainWasmInstance);
  const size = parseFloat(document.getElementById("shapeSize").value) || 0;

  const fn = mainWasmInstance.exports.table.get(slot);
  if (typeof fn !== "function") {
    document.querySelector(".result-table").innerHTML =
      `<div class="text-danger">JS <code>table.get(${slot})</code> returned <code>null</code> (empty slot).</div>`;
    return;
  }

  const area = fn(size);
  document.querySelector(".result-table").innerHTML =
    `<div>JS <code>table.get(${slot})(${size})</code> → ${shape.label} = <strong>${Number(area.toFixed(2))}</strong></div>` +
    `<div class="small text-muted mt-1"><code>${shape.label.toLowerCase()}Area</code> isn't exported — JS reached it through <code>exports.table</code>!</div>`;
}
