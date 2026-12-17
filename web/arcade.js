// Bit Shift – a single-screen, pointer and keyboard controlled arcade game.
(() => {
  const dialog = document.querySelector("#arcade");
  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const points = document.querySelector("#points");
  const best = document.querySelector("#best");
  const play = document.querySelector("#play");
  const { width, height } = canvas;
  const green = "#bdff32",
    pink = "#ff64a1";
  let state = "ready",
    score,
    player,
    drops,
    direction,
    elapsed,
    spawn,
    last,
    frame;
  try {
    best.textContent = Number(localStorage.getItem("bit-shift")) || 0;
  } catch {
    /* Storage can be disabled. */
  }

  function reset() {
    player = width / 2;
    score = elapsed = spawn = direction = 0;
    points.value = "0";
    drops = [];
  }
  function draw() {
    ctx.fillStyle = "#050905";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#25311b";
    for (let y = 0; y < height; y += 20) {
      for (let x = 0; x < width; x += 20) ctx.fillRect(x, (y + elapsed * 26) % height, 2, 2);
    }
    for (const drop of drops) {
      const { x, y, bad } = drop;
      ctx.fillStyle = bad ? pink : green;
      if (bad) {
        for (let i = -2; i <= 2; i++) {
          ctx.fillRect(x + 3 * i - 2, y + 3 * i - 2, 4, 4);
          ctx.fillRect(x + 3 * i - 2, y - 3 * i - 2, 4, 4);
        }
      } else {
        ctx.fillRect(x - 6, y - 6, 12, 12);
      }
    }
    ctx.fillStyle = green;
    ctx.fillRect(player - 18, 282, 36, 7);
    ctx.fillRect(player - 13, 289, 26, 5);
    ctx.fillRect(player - 18, 276, 5, 6);
    ctx.fillRect(player + 13, 276, 5, 6);
    if (state !== "running") {
      ctx.fillStyle = "#050905ee";
      ctx.fillRect(0, 106, width, 90);
      ctx.fillStyle = state === "over" ? pink : green;
      ctx.font = "17px Pixel, monospace";
      ctx.textAlign = "center";
      ctx.fillText({ ready: "READY?", paused: "PAUSED", over: "GAME OVER" }[state], width / 2, 159);
    }
  }
  function move(x) {
    player = Math.max(18, Math.min(width - 18, x));
  }
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    move(player + direction * dt * 335);
    spawn -= dt;
    if (spawn <= 0) {
      const bad = elapsed > 1 && Math.random() < 0.45;
      drops.push({ x: 16 + Math.random() * (width - 32), y: -10, bad });
      spawn = Math.max(0.25, 0.66 - elapsed * 0.01);
    }
    for (const drop of drops) {
      drop.y += dt * Math.min(340, 130 + elapsed * 6);
      if (drop.y < 271 || drop.y > 299 || Math.abs(drop.x - player) > 23) continue;
      if (drop.bad) {
        beep(92, 0.5);
        setState("over");
        return;
      }
      drop.y = height + 20;
      points.value = String(++score);
      beep(700 + (score % 8) * 80, 0.15);
      if (score > Number(best.textContent)) {
        best.textContent = String(score);
        try {
          localStorage.setItem("bit-shift", String(score));
        } catch {
          /* Session only. */
        }
      }
    }
    drops = drops.filter((drop) => drop.y < height + 10);
    draw();
    frame = requestAnimationFrame(tick);
  }
  function setState(next) {
    cancelAnimationFrame(frame);
    direction = 0;
    state = next;
    play.textContent = { ready: "Start", paused: "Resume", running: "Pause", over: "Retry" }[state];
    if (next === "running") {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    draw();
  }
  function toggle() {
    if (state === "over") reset();
    beep(425, 0.16);
    setState(state === "running" ? "paused" : "running");
  }
  document.querySelector("#start").addEventListener("click", () => {
    reset();
    dialog.showModal();
    play.focus();
    setState("ready");
    beep(660, 0.22);
  });
  play.addEventListener("click", toggle);
  dialog.addEventListener("close", () => cancelAnimationFrame(frame));
  dialog.addEventListener("keydown", (event) => {
    if (event.code === "Space" && !event.target.closest("form")) {
      event.preventDefault();
      if (!event.repeat) toggle();
    }
    if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      direction = event.key === "ArrowLeft" ? -1 : 1;
    }
  });
  dialog.addEventListener("keyup", (event) => {
    if (["ArrowLeft", "ArrowRight"].includes(event.key)) direction = 0;
  });
  window.addEventListener("blur", () => {
    if (dialog.open && state === "running") setState("paused");
  });
  for (const [id, sign] of [
    ["left", -1],
    ["right", 1],
  ]) {
    const key = document.getElementById(id);
    key.addEventListener("pointerdown", (event) => {
      key.setPointerCapture(event.pointerId);
      direction = sign;
      move(player + sign * 12);
    });
    key.addEventListener("lostpointercapture", () => (direction = 0));
    key.addEventListener("click", (event) => {
      if (event.detail === 0) move(player + sign * 24);
    });
  }
  function follow(event) {
    const rect = canvas.getBoundingClientRect();
    move(((event.clientX - rect.left) / rect.width) * width);
  }
  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    follow(event);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (canvas.hasPointerCapture(event.pointerId)) follow(event);
  });
})();
