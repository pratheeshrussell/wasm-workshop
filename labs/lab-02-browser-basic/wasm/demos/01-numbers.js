// Concept 1: Numbers (Arithmetic) — add(i32, i32): i32

export function callAdd(wasm) {
  const num1 = parseInt(document.getElementById("number1").value, 10) || 0;
  const num2 = parseInt(document.getElementById("number2").value, 10) || 0;

  const result = wasm.add(num1, num2);
  document.querySelector(".wasm-result.result-1").innerText = result;
}
