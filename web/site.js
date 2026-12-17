const root = document.documentElement;
const menu = document.querySelector("#menu");
const nav = document.querySelector("nav");
const sound = document.querySelector("#sound");
const motion = document.querySelector("#motion");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function showMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", (event) => {
  showMenu(!nav.classList.contains("open"));
  if (event.detail === 0 && nav.classList.contains("open")) nav.querySelector("a").focus();
});
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});
document.querySelector("header").addEventListener("focusout", (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) showMenu(false);
});

let audio;
function beep(frequency, length = 0.08) {
  if (sound.getAttribute("aria-pressed") !== "true") return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.035, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + length);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + length);
}
if (!window.AudioContext) sound.hidden = true;
sound.addEventListener("click", () => {
  audio ??= new AudioContext();
  audio.resume();
  const enabled = sound.getAttribute("aria-pressed") !== "true";
  sound.setAttribute("aria-pressed", String(enabled));
  sound.title = enabled ? "Turn sound off" : "Turn sound on";
  document.querySelector("#audio-label").textContent = enabled ? "On" : "Off";
  beep(880, 0.2);
});
document.addEventListener("click", (event) => {
  if (event.target.closest("a,summary")) beep(520);
});

const ticker = document.querySelector(".stack");
const duplicate = ticker.cloneNode(true);
duplicate.setAttribute("aria-hidden", "true");
ticker.after(duplicate);
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("reveal");
      reveal.unobserve(entry.target);
    }
  },
  { threshold: 0.08 },
);
document.querySelectorAll("article,.chapter h2,.jobs,footer h2").forEach((node) => reveal.observe(node));

let moving;
function setMotion(enabled) {
  moving = enabled;
  root.classList.toggle("still", !moving);
  root.classList.toggle("animated", moving);
  motion.setAttribute("aria-pressed", String(moving));
  motion.textContent = moving ? "Motion on" : "Motion off";
  document.dispatchEvent(new Event("motionchange"));
}
setMotion(!reduced.matches);
motion.addEventListener("click", () => setMotion(!moving));
reduced.addEventListener("change", () => setMotion(!reduced.matches));

function tilt(area, target, degrees) {
  function reset() {
    target.style.removeProperty("--rx");
    target.style.removeProperty("--ry");
  }
  area.addEventListener("pointermove", (event) => {
    if (!moving || event.pointerType !== "mouse") return;
    const box = area.getBoundingClientRect();
    target.style.setProperty("--rx", (0.5 - (event.clientY - box.top) / box.height) * degrees + "deg");
    target.style.setProperty("--ry", ((event.clientX - box.left) / box.width - 0.5) * degrees + "deg");
  });
  area.addEventListener("pointerleave", reset);
  document.addEventListener("motionchange", reset);
}
tilt(document.querySelector(".hero"), document.querySelector(".machine"), 12);
document.querySelectorAll(".cover").forEach((cover) => tilt(cover, cover.querySelector("img"), 32));

// Keep the ambient canvases idle when hidden, offscreen, or motion is disabled.
function animate(canvas, paint) {
  const ctx = canvas.getContext("2d");
  let visible = true,
    frame,
    last = 0;
  function draw(now) {
    if (!visible || document.hidden || document.querySelector("#arcade").open) return;
    if (now - last >= 32 || last === 0) {
      last = now;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const scale = Math.min(2, devicePixelRatio);
      if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
      }
      ctx.clearRect(0, 0, w, h);
      paint(ctx, w, h, now / 1000);
    }
    if (moving) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    draw(performance.now());
  }
  refresh();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  new ResizeObserver(refresh).observe(canvas);
  document.addEventListener("visibilitychange", refresh);
  document.querySelector("#arcade").addEventListener("close", refresh);
  document.addEventListener("motionchange", refresh);
}

// Phosphor dust, registration marks and a rolling grid of points behind the CRT.
const dots = Array.from({ length: 120 }, () => [Math.random(), Math.random(), Math.random()]);
animate(document.querySelector("#field"), (ctx, w, h, t) => {
  const small = w <= 700;
  const left = small ? 0 : w * 0.43;
  const top = small ? h * 0.55 : 0;
  for (const [u, v, z] of dots) {
    const x = left + u * (w - left);
    const y = top + ((v + 1 - ((t * (0.006 + z * 0.007)) % 1)) % 1) * (h - top);
    ctx.fillStyle = z > 0.6 ? "#beff37" : "#fff";
    ctx.globalAlpha = (0.45 + 0.25 * Math.sin(t * 1.8 + v * 28)) * z;
    ctx.fillRect(x, y, 1 + z * 1.6, 1 + z * 1.6);
  }
  ctx.fillStyle = "#b6ff32";
  for (const [u, v] of [
    [0.07, 0.18],
    [0.88, 0.13],
    [0.96, 0.65],
    [0.03, 0.72],
    [0.8, 0.9],
  ]) {
    const x = Math.floor(left + u * (w - left));
    const y = Math.floor(top + v * (h - top));
    ctx.globalAlpha = 0.74;
    ctx.fillRect(x - 5, y, 11, 1);
    ctx.fillRect(x, y - 5, 1, 11);
  }
  for (let x = left; x < w; x += 9) {
    const u = (x - left) / (w - left);
    for (let row = 0; row < 27; row++) {
      const v = row / 27;
      const y =
        h -
        (h - top) *
          (0.08 +
            0.29 * v +
            0.085 * Math.sin(8 * u + v * 2 + t * 0.7) +
            0.055 * Math.cos(12 * u - 3 * v - t * 0.4));
      ctx.globalAlpha = 0.38 * Math.sin(v * Math.PI) * (small ? 1 : Math.min(u * 6, 1));
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
  ctx.globalAlpha = 1;
});

// Perspective projection of a spinning, rippling torus.
animate(document.querySelector("#wire"), (ctx, w, h, t) => {
  const size = Math.min(w, h) * 0.315;
  const tilt = 0.9 + 0.42 * Math.sin(t * 0.6);
  const spin = t * 0.32;
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 80; i++) {
    const a = (Math.PI * 2 * i) / 80;
    const depth = Math.sin(a) * Math.sin(tilt);
    ctx.strokeStyle = "rgba(184,255,48," + (0.56 + 0.39 * depth) + ")";
    ctx.beginPath();
    for (let j = 0; j <= 48; j++) {
      const b = (Math.PI * j) / 24;
      const radius = 1 + 0.42 * Math.cos(b);
      const x = radius * Math.cos(a);
      const y = radius * Math.sin(a);
      const z = 0.42 * Math.sin(b) + 0.26 * Math.sin(3 * a + t);
      const py = y * Math.cos(tilt) - z * Math.sin(tilt);
      const zoom = size / (1 - (y * Math.sin(tilt) + z * Math.cos(tilt)) * 0.16);
      ctx.lineTo(
        w * 0.5 + zoom * (x * Math.cos(spin) - py * Math.sin(spin)),
        h * 0.5 + zoom * (x * Math.sin(spin) + py * Math.cos(spin)),
      );
    }
    ctx.stroke();
  }
});
