/**
 * Falling coffee beans — Canvas animation for warm-toned page backgrounds.
 *
 * Usage: <canvas data-beans-canvas class="hero-canvas"></canvas>
 * Auto-initialises any element with that attribute.
 * Honours prefers-reduced-motion (draws a static frame instead of animating).
 */
export function initBeansCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const palette = ["#7c5340", "#8a5a3b", "#6b452f", "#5c3a27", "#a0674a"];
  let width = 0;
  let height = 0;
  let beans = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn() {
    const target = Math.max(
      14,
      Math.min(60, Math.round((width * height) / 26000)),
    );
    beans = [];
    for (let i = 0; i < target; i += 1) {
      beans.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 5 + Math.random() * 9,
        speed: 0.35 + Math.random() * 1.1,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        sway: Math.random() * 0.02 + 0.008,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
  }

  function drawBean(bean) {
    ctx.save();
    ctx.translate(bean.x, bean.y);
    ctx.rotate(bean.rotation);
    ctx.scale(1, 0.62); // squash into a bean-ish ellipse

    // shadow under bean (subtle depth)
    ctx.beginPath();
    ctx.ellipse(1.5, 2.5, bean.size * 0.7, bean.size, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    ctx.fill();

    // bean body
    ctx.beginPath();
    ctx.ellipse(0, 0, bean.size * 0.7, bean.size, 0, 0, Math.PI * 2);
    ctx.fillStyle = bean.color;
    ctx.fill();

    // the seam (famous coffee-bean crack)
    ctx.beginPath();
    ctx.ellipse(-1, 0, bean.size * 0.34, bean.size * 0.82, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(30, 15, 8, 0.55)";
    ctx.fill();

    // glossy highlight
    ctx.beginPath();
    ctx.ellipse(
      -bean.size * 0.22,
      -bean.size * 0.35,
      bean.size * 0.16,
      bean.size * 0.3,
      -0.5,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = "rgba(255, 226, 190, 0.28)";
    ctx.fill();

    ctx.restore();
  }

  function frame() {
    if (!reduceMotion) {
      for (const bean of beans) {
        bean.y += bean.speed;
        bean.x += Math.sin(bean.y * bean.sway + bean.phase);
        bean.rotation += bean.spin;
        if (bean.y - bean.size > height) {
          bean.y = -bean.size - 12;
          bean.x = Math.random() * width;
        }
        if (bean.x < -bean.size) bean.x = width + bean.size;
        if (bean.x > width + bean.size) bean.x = -bean.size;
      }
    }
    ctx.clearRect(0, 0, width, height);
    for (const bean of beans) drawBean(bean);
    if (!reduceMotion) requestAnimationFrame(frame);
  }

  function start() {
    resize();
    spawn();
    frame();
  }

  const onResize = () => {
    resize();
    spawn();
  };

  window.addEventListener("resize", onResize);
  start();

  return () => window.removeEventListener("resize", onResize);
}

/** Auto-init every canvas tagged with data-beans-canvas. */
export function autoInitBeans() {
  document.querySelectorAll("[data-beans-canvas]").forEach((canvas) => {
    if (!canvas.dataset.initialised) {
      canvas.dataset.initialised = "true";
      initBeansCanvas(canvas);
    }
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoInitBeans);
  } else {
    autoInitBeans();
  }
}
