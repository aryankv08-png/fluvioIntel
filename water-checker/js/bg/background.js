// Mounts the torus-knot particle field as a fixed, full-viewport page background.
const SETTINGS = {
  count: 250000,
  size: 1.95,
  speed: 0.45,
  opacity: 0.7,
  bloomStrength: 0.75,
  bloomRadius: 0.08,
  bloomThreshold: 0.21,
  colorA: "#25b8ff",
  colorB: "#4dacff",
  autorotate: false,
};
const FORM = { kind: "knot", seed: 4093272256 };
const DPR_CAP = 2;

async function mount() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const container = canvas.parentElement;

  let studio;
  try {
    const { ParticleStudio } = await import("./engine.js");
    studio = new ParticleStudio(canvas, { ...SETTINGS });
  } catch (_err) {
    if (container) container.style.display = "none";
    return;
  }

  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    if (!w || !h) return;
    studio.resize(w, h, Math.min(window.devicePixelRatio || 1, DPR_CAP));
  };
  resize();
  new ResizeObserver(resize).observe(document.documentElement);

  // Respect reduced-motion: slow the flow right down.
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const applyMotion = () => studio.setSpeed(rm.matches ? Math.min(SETTINGS.speed, 0.12) : SETTINGS.speed);
  applyMotion();
  rm.addEventListener?.("change", applyMotion);

  studio.showForm(FORM.kind, FORM.seed, "gather");

  let last = performance.now();
  let playing = !document.hidden;
  document.addEventListener("visibilitychange", () => { playing = !document.hidden; last = performance.now(); });
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (playing) studio.renderFrame(dt);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

mount();
