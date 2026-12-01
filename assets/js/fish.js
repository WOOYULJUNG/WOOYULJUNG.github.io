// A few simple fish that swim behind the page content.
// The layer is fixed to the viewport, so it stays in place while scrolling.
// On the homepage, one fish carries a greeting bubble ("Welcome" or "Have a
// great day") that pops after a few seconds.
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

  // Greeting bubble: on every load of the homepage, with a random message.
  const HOLD_MS = 6000;
  const POP_MS = 320;
  const BUBBLE_FONT = "500 13px Roboto, 'Helvetica Neue', Arial, sans-serif";
  const message = Math.random() < 0.5 ? "Welcome" : "Have a great day";
  let welcome = null;
  let bubbleOffset = 0;
  const isHome = !!document.querySelector(".about-page");
  if (isHome) {
    const f = fish[0];
    f.size = 30;
    // Bubble half-width from the message.
    ctx.font = BUBBLE_FONT;
    const rx = ctx.measureText(message).width / 2 + 16;
    f.speed = 3;
    const drift = (f.speed * HOLD_MS) / 1000; // distance swum before the pop
    const behind = f.size * 0.97; // tail side
    const mouth = f.size * 0.55;
    const content = document.querySelector(".post") || document.querySelector(".container");
    const navbar = document.querySelector("#navbar");
    const leftEdge = content ? content.getBoundingClientRect().left : 0;
    const navBottom = navbar ? navbar.getBoundingClientRect().bottom : 56;
    // Bubble beside the mouth, or above the head when the margin is narrow.
    const layouts = [rx * 0.75 + 6, -rx * 0.3].map((offset) => {
      const left = Math.max(behind, rx - offset - mouth);
      const right = mouth + offset + rx + drift;
      return { offset, left, right };
    });
    const fit = layouts.find((l) => leftEdge >= l.left + l.right + 24);
    if (fit) {
      // centre fish and bubble in the empty space left of the content column
      f.x = (leftEdge - (fit.left + fit.right)) / 2 + fit.left;
      f.y = f.baseY = Math.max(150, H * 0.3);
      f.dir = 1;
      bubbleOffset = fit.offset;
    } else {
      // no room on the left: right of the page title, below the navbar
      f.x = W - behind - 12;
      f.y = f.baseY = navBottom + 60;
      f.dir = -1;
      bubbleOffset = layouts[0].offset;
    }
    f.facing = f.dir;
    f.bob = 4;
    f.color = palette[0];
    welcome = { fish: f, start: performance.now(), popAt: null, particles: [] };
  }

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

  // Round speech bubble above the fish's mouth, joined by two small dots;
  // returns its centre and size.
  const drawBubble = (f, scale, alpha) => {
    const side = f.facing >= 0 ? 1 : -1;
    ctx.save();
    ctx.font = BUBBLE_FONT;
    const rx = ctx.measureText(message).width / 2 + 16;
    const ry = 16;
    const mouthX = f.x + side * f.size * 0.55;
    const mouthY = f.y - f.size * 0.2;
    const cx = mouthX + side * bubbleOffset;
    const cy = mouthY - ry - 18;

    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#222228";
    ctx.fillStyle = "#ffffff";

    const dot = (x, y, r) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    dot(mouthX + side * 3, mouthY - 5, 2.2);
    dot(mouthX + side * 8, mouthY - 13, 3.4);

    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#2b2b35";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(message, cx, cy + 0.5);
    ctx.restore();
    return { cx, cy, w: rx * 2, h: ry * 2 };
  };

  const updateWelcome = (now) => {
    if (!welcome) return;
    if (welcome.popAt === null) {
      const box = drawBubble(welcome.fish, 1, 1);
      if (now - welcome.start > HOLD_MS) {
        welcome.popAt = now;
        welcome.particles = Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + rand(-0.2, 0.2);
          return {
            x: box.cx + Math.cos(a) * box.w * 0.35,
            y: box.cy + Math.sin(a) * box.h * 0.5,
            vx: Math.cos(a) * rand(40, 70),
            vy: Math.sin(a) * rand(40, 70),
            r: rand(1.8, 3.2),
          };
        });
      }
      return;
    }
    const since = now - welcome.popAt;
    if (since < POP_MS) drawBubble(welcome.fish, 1 + 0.25 * (since / POP_MS), 1 - since / POP_MS);
    const life = since / 700;
    if (life >= 1) {
      welcome = null;
      return;
    }
    ctx.save();
    ctx.globalAlpha = 1 - life;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#222228";
    ctx.lineWidth = 1;
    welcome.particles.forEach((d) => {
      const tt = since / 1000;
      ctx.beginPath();
      ctx.arc(d.x + d.vx * tt, d.y + d.vy * tt, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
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
    updateWelcome(now);

    if (!reduceMotion) window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);

  // Without animation, show the bubble and remove it after the same delay.
  if (reduceMotion && welcome) {
    window.setTimeout(() => {
      welcome = null;
      frame(performance.now());
    }, HOLD_MS);
  }
})();
