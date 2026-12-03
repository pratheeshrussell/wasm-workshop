// Concept 2: Strings & Memory — greet(string): string
// Note: AssemblyScript's build/release.js automatically lowers/lifts the string across linear memory.

export function callGreet(wasm) {
  const name = document.getElementById("greetName").value || "World";

  const result = wasm.greet(name);
  document.querySelector(".wasm-result.result-2").innerText = result;
}
