// A few simple fish that swim behind the page content.
// The layer is fixed to the viewport, so it stays in place while scrolling.
(() => {
  if (window.__fishInitialized) return;
  window.__fishInitialized = true;

  const palette = ["#7fb0e6", "#f2a07e"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let W = 0;
  let H = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const rand = (a, b) => a + Math.random() * (b - a);
  const count = W < 576 ? 2 : 4;

  const fish = Array.from({ length: count }, (_, i) => {
    const dir = Math.random() < 0.5 ? 1 : -1;
    return {
      x: rand(0.05, 0.95) * W,
      y: rand(0.15, 0.9) * H,
      size: rand(22, 34),
      speed: rand(5, 10),
      dir,
      facing: dir,
      color: palette[i % palette.length],
      phase: rand(0, Math.PI * 2),
      bob: rand(6, 14),
      baseY: 0,
    };
  });
  fish.forEach((f) => (f.baseY = f.y));

  const drawFish = (f, t) => {
    const s = f.size;
    const wag = Math.sin(t * 2.5 + f.phase) * 0.22;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    ctx.globalAlpha = 0.8;

    // tail
    ctx.save();
    ctx.translate(-s * 0.45, 0);
    ctx.rotate(wag);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-s * 0.42, -s * 0.3);
    ctx.quadraticCurveTo(-s * 0.32, 0, -s * 0.42, s * 0.3);
    ctx.closePath();
    ctx.fillStyle = f.color;
    ctx.fill();
    ctx.restore();

    // body
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.55, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = f.color;
    ctx.fill();

    // eye
    ctx.beginPath();
    ctx.arc(s * 0.27, -s * 0.07, s * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = "#2b2b35";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.29, -s * 0.1, s * 0.025, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.restore();
  };

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    fish.forEach((f) => {
      if (!reduceMotion) {
        f.x += f.dir * f.speed * dt;
        f.y = f.baseY + Math.sin(t * 0.35 + f.phase) * f.bob;
        const margin = f.size;
        if (f.x > W - margin && f.dir > 0) f.dir = -1;
        if (f.x < margin && f.dir < 0) f.dir = 1;
        // turn smoothly instead of flipping at once
        f.facing += (f.dir - f.facing) * Math.min(1, dt * 2);
        if (f.baseY > H * 0.92 || f.baseY < H * 0.1) f.baseY = rand(0.15, 0.9) * H;
      }
      drawFish(f, reduceMotion ? 0 : t);
    });

    if (!reduceMotion) window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
})();
