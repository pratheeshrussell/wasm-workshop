// Concept 6: Memory Growth (memory.grow) & Buffer Detachment

function toHex(addr) {
  return "0x" + addr.toString(16).toUpperCase().padStart(8, "0");
}

export function updateMemoryStats(wasm) {
  const bytes = wasm.memory.buffer.byteLength;
  document.getElementById("memPages").innerText = wasm.getMemorySize();
  document.getElementById("memBytes").innerText = bytes.toLocaleString();
  document.getElementById("memRange").innerText =
    `${toHex(0)} – ${toHex(bytes - 1)}`;
}

export function callGrowMemory(wasm) {
  // 1. Create a JS view of Wasm memory BEFORE growing
  const prevPages = wasm.getMemorySize();
  const oldMemory = wasm.memory.buffer;
  const oldView = new Uint8Array(oldMemory);
  const sizeBefore = oldView.byteLength;

  // Log a beforer table in DevTools Console
  console.group(`Before memory Growth:`);
  console.table({
    "oldView": {
      byteLength: sizeBefore,
      detached: oldMemory.detached,
      addressRange: `${toHex(0)} – ${toHex(sizeBefore - 1)}`,
    }
  });
  console.log("old memory", oldMemory)
  console.groupEnd();
  // 2. Ask Wasm to grow memory by 1 page (+64 KB)
  wasm.growMemory(1);

  // 3. Growing detaches the old buffer (oldView.byteLength becomes 0).
  //    Always create a fresh view on wasm.memory.buffer after growing.
  const newPages = wasm.getMemorySize();
  const newView = new Uint8Array(wasm.memory.buffer);

  updateMemoryStats(wasm);

  // Log a clean before/after table in DevTools Console
  console.group(`After Memory Growth: `);
  console.table({
    "oldView (after grow)": {
      byteLength: oldView.byteLength,
      detached: oldMemory.detached,
      addressRange: "DETACHED",
    },
    "newView (after grow)": {
      byteLength: newView.byteLength,
      detached: wasm.memory.buffer.detached,
      addressRange: `${toHex(0)} – ${toHex(newView.byteLength - 1)}`,
    },
  });
  console.log("Old memory:", oldMemory);
  console.log("New memory:", wasm.memory.buffer);
  console.groupEnd();

  document.querySelector(".wasm-result.result-6").innerHTML = `
    <div>
      Before grow: <code>oldView.byteLength</code> = ${sizeBefore.toLocaleString()} bytes<br>
      After grow: <code>oldView.byteLength</code> = <span class="text-danger">${oldView.byteLength} (detached!)</span><br>
      Fresh view: <code>newView.byteLength</code> = <span class="text-success">${newView.byteLength.toLocaleString()} bytes</span>
    </div>
  `;
}
