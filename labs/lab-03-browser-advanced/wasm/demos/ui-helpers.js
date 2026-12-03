// Non-Wasm UI helpers: 60 FPS heartbeat animation, UI click test, and COI status badge

// 60 FPS Animation Loop for Concept 3 (Main Thread vs. Web Worker)
export function startHeartbeatAnimation() {
  let animPos = 0;
  let animDir = 1;

  function tickAnimation() {
    const track = document.getElementById("fpsTrack");
    const ball = document.getElementById("fpsBall");
    if (track && ball) {
      const maxLeft = (track.clientWidth || 500) - 26;
      animPos += animDir * 4.5;
      if (animPos >= maxLeft) {
        animPos = maxLeft;
        animDir = -1;
      } else if (animPos <= 4) {
        animPos = 4;
        animDir = 1;
      }
      ball.style.transform = `translateX(${animPos}px)`;
    }
    requestAnimationFrame(tickAnimation);
  }

  requestAnimationFrame(tickAnimation);
}

// Interactive UI button to test Main Thread responsiveness during heavy Wasm calls
export function incrementUiTestClick() {
  const el = document.getElementById("uiClickCount");
  if (el) {
    el.innerText = parseInt(el.innerText, 10) + 1;
  }
}

// Display whether Cross-Origin Isolation (COOP + COEP) is enabled for SharedArrayBuffer
export function updateCoiStatusBadge() {
  const coiBadge = document.getElementById("coiStatusBadge");
  if (!coiBadge) return;

  if (window.crossOriginIsolated) {
    coiBadge.className = "badge bg-success";
    coiBadge.innerText = "Shared Memory Ready ✓";
  } else {
    coiBadge.className = "badge bg-danger";
    coiBadge.innerText = "Needs npm start (COOP/COEP)";
  }
}
