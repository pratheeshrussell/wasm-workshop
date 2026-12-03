// Concept 5: Linear Memory — JS allocates in Wasm heap, writes raw bytes to memory.buffer, Wasm reads via load<u8>

export function callSumMemory(wasm) {
  const inputStr = document.getElementById("memoryNumbers").value;
  const numbers = inputStr
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !isNaN(n));
  if (numbers.length === 0) return;

  // Ask Wasm to allocate a safe region on its heap (avoids overwriting static data/stack)
  const ptr = wasm.alloc(numbers.length);
  console.log("pointer", ptr);
  try {
    // Create the view AFTER alloc() in case allocation grew linear memory
    const mem = new Uint8Array(wasm.memory.buffer);
    for (let i = 0; i < numbers.length; i++) {
      mem[ptr + i] = numbers[i] & 0xff;
    }

    const sum = wasm.sumMemory(ptr, numbers.length);
    document.querySelector(".wasm-result.result-5").innerText =
      `Sum: ${sum} (allocated & wrote ${numbers.length} bytes at offset ${ptr})`;
  } finally {
    console.log("memory cleared")
    //wasm.free(ptr);
  }
}
