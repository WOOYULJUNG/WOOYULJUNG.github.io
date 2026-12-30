// Minimal monochrome live sketches with clear, concrete visual examples.
(() => {
  const canvases = Array.from(document.querySelectorAll("canvas[data-sketch]"));
  if (!canvases.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let cachedPal = null;
  const readPalette = () => {
    const s = getComputedStyle(document.documentElement);
    const ink = (s.getPropertyValue("--global-text-color") || "#222").trim();
    const muted = (s.getPropertyValue("--global-text-color-light") || "#888").trim();
    const faint = (s.getPropertyValue("--global-divider-color") || "#ddd").trim();
    const bg = (s.getPropertyValue("--global-bg-color") || "#fff").trim();
    cachedPal = { ink, muted, faint, bg };
    return cachedPal;
  };
  const getPalette = () => cachedPal || readPalette();

  new MutationObserver(() => readPalette()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-theme-setting"],
  });

  const labelFont = "12.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  const serifFont = "italic 13.5px 'Iowan Old Style', Georgia, serif";

  // --- Cover: serene minimalist 2D phase-portrait streamlines (no anatomical outline) ---
  function initPhaseCover(canvas) {
    const wells = [
      { x: -0.44, y: 0.04, spin: 0.52 },
      { x: 0.44, y: -0.04, spin: -0.52 },
    ];

    const flow = (x, y) => {
      const beta = 3.8;
      const d0 = (x - wells[0].x) ** 2 + (y - wells[0].y) ** 2;
      const d1 = (x - wells[1].x) ** 2 + (y - wells[1].y) ** 2;
      const e0 = Math.exp(-beta * d0);
      const e1 = Math.exp(-beta * d1);
      const z = e0 + e1 + 1e-9;
      const w0 = e0 / z;
      const w1 = e1 / z;

      const dx0 = x - wells[0].x;
      const dy0 = y - wells[0].y;
      const dx1 = x - wells[1].x;
      const dy1 = y - wells[1].y;

      return {
        vx: w0 * (-0.7 * dx0 - wells[0].spin * dy0) + w1 * (-0.7 * dx1 - wells[1].spin * dy1),
        vy: w0 * (wells[0].spin * dx0 - 0.7 * dy0) + w1 * (wells[1].spin * dx1 - 0.7 * dy1),
      };
    };

    // Precompute clean continuous streamlines starting around the perimeter
    const lines = [];
    const perim = 18;
    for (let k = 0; k < perim; k++) {
      const a = (k / perim) * Math.PI * 2 + 0.12;
      let x = Math.cos(a) * 1.08;
      let y = Math.sin(a) * 0.78;
      const pts = [{ x, y }];
      for (let step = 0; step < 90; step++) {
        const { vx, vy } = flow(x, y);
        const m = Math.hypot(vx, vy);
        if (m < 0.025) break;
        x += (vx / m) * 0.024;
        y += (vy / m) * 0.024;
        pts.push({ x, y });
      }
      lines.push(pts);
    }

    // Two quiet dots gliding slowly along two streamlines
    let prog = [0.15, 0.58];

    canvas.addEventListener("pointerdown", () => {
      prog = [0, 0.35];
    });

    return (ctx, w, h, dt, pal) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const sx = w * 0.44;
      const sy = h * 0.44;

      // Delicate continuous streamlines (0.9px faint ink)
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1.05;
      for (const pts of lines) {
        ctx.beginPath();
        pts.forEach((p, idx) => {
          const px = cx + p.x * sx;
          const py = cy + p.y * sy;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }

      // Two calm attractor centers
      for (const well of wells) {
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(cx + well.x * sx, cy + well.y * sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Two slow ink dots tracing clean paths into the two attractors
      const activeLines = [lines[2], lines[11]];
      if (!reduceMotion.matches) {
        prog = prog.map((u) => (u + dt * 0.14) % 1);
      }

      activeLines.forEach((pts, idx) => {
        const t = prog[idx];
        const iMax = Math.floor(t * (pts.length - 1));
        const iMin = Math.max(0, iMax - 22);
        ctx.lineWidth = 1.5;
        for (let i = iMin + 1; i <= iMax; i++) {
          ctx.strokeStyle = pal.ink;
          ctx.globalAlpha = ((i - iMin) / Math.max(1, iMax - iMin)) * 0.78;
          ctx.beginPath();
          ctx.moveTo(cx + pts[i - 1].x * sx, cy + pts[i - 1].y * sy);
          ctx.lineTo(cx + pts[i].x * sx, cy + pts[i].y * sy);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        const head = pts[iMax];
        if (head) {
          ctx.fillStyle = pal.ink;
          ctx.beginPath();
          ctx.arc(cx + head.x * sx, cy + head.y * sy, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };
  }

  // --- Cover: pure text-free loop ---
  function initLoop(canvas) {
    const trails = [];
    const spawn = (nx, ny) => {
      trails.push({ x: nx, y: ny, pts: [{ x: nx, y: ny }], age: 0 });
      if (trails.length > 5) trails.shift();
    };
    spawn(-0.68, -0.34);
    spawn(0.62, 0.36);

    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      spawn(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    });

    return (ctx, w, h, dt, pal) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rx = w * 0.34;
      const ry = h * 0.34;

      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      for (const f of [0.38, 0.72, 1.0]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * f, ry * f, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.8, 0, Math.PI * 2);
      ctx.fill();

      for (const tr of trails) {
        if (!reduceMotion.matches) {
          const vx = -0.28 * tr.x - 1.1 * tr.y;
          const vy = 1.1 * tr.x - 0.28 * tr.y;
          tr.x += vx * dt;
          tr.y += vy * dt;
          tr.age += dt;
          tr.pts.push({ x: tr.x, y: tr.y });
          if (tr.pts.length > 130) tr.pts.shift();
          if (Math.hypot(tr.x, tr.y) < 0.035 && tr.age > 5) {
            const ang = Math.random() * Math.PI * 2;
            tr.x = Math.cos(ang) * 0.82;
            tr.y = Math.sin(ang) * 0.78;
            tr.pts = [{ x: tr.x, y: tr.y }];
            tr.age = 0;
          }
        }

        if (tr.pts.length > 1) {
          ctx.lineWidth = 1.5;
          for (let i = 1; i < tr.pts.length; i++) {
            ctx.strokeStyle = pal.ink;
            ctx.globalAlpha = (i / tr.pts.length) * 0.75;
            ctx.beginPath();
            ctx.moveTo(cx + tr.pts[i - 1].x * rx, cy + tr.pts[i - 1].y * ry);
            ctx.lineTo(cx + tr.pts[i].x * rx, cy + tr.pts[i].y * ry);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(cx + tr.x * rx, cy + tr.y * ry, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };
  }

  // --- 1. Dynamicalism: static one-shot map (left) vs continuous trajectory v(t) (right) ---
  function initDynamicalism(canvas) {
    let pulseT = 0;
    const trails = [{ x: -0.78, y: -0.42, pts: [{ x: -0.78, y: -0.42 }], age: 0 }];

    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      if (px >= 0.44) {
        const nx = ((px - 0.72) / 0.22);
        const ny = ((py - 0.5) / 0.32);
        trails.push({ x: Math.max(-1, Math.min(1, nx)), y: Math.max(-1, Math.min(1, ny)), pts: [], age: 0 });
        if (trails.length > 4) trails.shift();
      } else {
        pulseT = 0;
      }
    });

    return (ctx, w, h, dt, pal) => {
      if (!reduceMotion.matches) pulseT = (pulseT + dt * 0.55) % 1;

      // Subtle vertical divider
      const divX = w * 0.44;
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(divX, h * 0.16);
      ctx.lineTo(divX, h * 0.84);
      ctx.stroke();

      // --- Left: Static symbol / one-shot mapping ---
      const lcx = w * 0.22;
      const cy = h * 0.52;
      const xIn = w * 0.09;
      const xOut = w * 0.35;

      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "center";
      ctx.fillText("static map", lcx, h * 0.2);

      // Line from input to output
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(xIn + 14, cy);
      ctx.lineTo(xOut - 14, cy);
      ctx.stroke();

      // Input & Output dots
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.3;
      ctx.fillStyle = pal.bg;
      ctx.beginPath();
      ctx.arc(xIn, cy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(xOut, cy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = serifFont;
      ctx.fillStyle = pal.ink;
      ctx.fillText("x", xIn, cy + 4);
      ctx.fillText("y", xOut, cy + 4);

      // Single discrete pulse that travels across, flashes y, and goes blank
      if (pulseT < 0.55) {
        const u = pulseT / 0.55;
        const px = xIn + 14 + u * (xOut - xIn - 28);
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(px, cy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (pulseT < 0.72) {
        ctx.fillStyle = pal.ink;
        ctx.globalAlpha = 0.14;
        ctx.beginPath();
        ctx.arc(xOut, cy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.fillText(pulseT > 0.72 ? "resets to blank" : "input → output", lcx, h * 0.8);

      // --- Right: Continuous dynamical trajectory v(t) ---
      const rcx = w * 0.72;
      const rx = w * 0.2;
      const ry = h * 0.28;

      ctx.fillStyle = pal.ink;
      ctx.fillText("dynamical state v(t)", rcx, h * 0.2);

      // Subtle state-space axes
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rcx - rx, cy);
      ctx.lineTo(rcx + rx, cy);
      ctx.moveTo(rcx, cy - ry);
      ctx.lineTo(rcx, cy + ry);
      ctx.stroke();

      // Attractor center
      ctx.fillStyle = pal.muted;
      ctx.beginPath();
      ctx.arc(rcx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();

      for (const tr of trails) {
        if (!reduceMotion.matches) {
          const vx = -0.26 * tr.x - 1.15 * tr.y;
          const vy = 1.15 * tr.x - 0.26 * tr.y;
          tr.x += vx * dt;
          tr.y += vy * dt;
          tr.age += dt;
          tr.pts.push({ x: tr.x, y: tr.y });
          if (tr.pts.length > 130) tr.pts.shift();
          if (Math.hypot(tr.x, tr.y) < 0.04 && tr.age > 5) {
            const ang = Math.random() * Math.PI * 2;
            tr.x = Math.cos(ang) * 0.88;
            tr.y = Math.sin(ang) * 0.82;
            tr.pts = [{ x: tr.x, y: tr.y }];
            tr.age = 0;
          }
        }

        if (tr.pts.length > 1) {
          ctx.lineWidth = 1.5;
          for (let i = 1; i < tr.pts.length; i++) {
            ctx.strokeStyle = pal.ink;
            ctx.globalAlpha = (i / tr.pts.length) * 0.8;
            ctx.beginPath();
            ctx.moveTo(rcx + tr.pts[i - 1].x * rx, cy + tr.pts[i - 1].y * ry);
            ctx.lineTo(rcx + tr.pts[i].x * rx, cy + tr.pts[i].y * ry);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        const dx = rcx + tr.x * rx;
        const dy = cy + tr.y * ry;
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(dx, dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.fillText("keeps evolving in time", rcx, h * 0.85);
    };
  }

  // --- 2. Attractors in the brain: ring neurons tracking fruit fly heading ---
  function initBrainRing(canvas) {
    const N = 16;
    let ringAng = -0.5;
    let targetAng = null;
    const vel = 0.42;

    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      targetAng = Math.atan2(e.clientY - (r.top + r.height * 0.5), e.clientX - (r.left + r.width * 0.5));
    });

    return (ctx, w, h, dt, pal) => {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const rad = Math.min(w, h) * 0.33;

      if (!reduceMotion.matches) {
        if (targetAng !== null) {
          let diff = targetAng - ringAng;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          ringAng += diff * Math.min(1, dt * 6);
          if (Math.abs(diff) < 0.02) targetAng = null;
        } else {
          ringAng += vel * dt;
        }
      }

      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const nx = cx + Math.cos(a) * rad;
        const ny = cy + Math.sin(a) * rad;
        const act = Math.pow(Math.max(0, Math.cos(a - ringAng)), 3);

        ctx.beginPath();
        ctx.arc(nx, ny, 3.2 + act * 4.0, 0, Math.PI * 2);
        ctx.fillStyle = pal.bg;
        ctx.fill();
        ctx.strokeStyle = pal.ink;
        ctx.globalAlpha = 0.25 + act * 0.75;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        if (act > 0.08) {
          ctx.fillStyle = pal.ink;
          ctx.globalAlpha = act;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Fruit fly in center
      const s = rad * 0.23;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ringAng);

      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(s * 1.2, 0);
      ctx.lineTo(rad - 12, 0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = pal.muted;
      ctx.lineWidth = 1.15;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(-s * 0.22, side * s * 0.62);
        ctx.rotate(side * 0.55);
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.88, s * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.ellipse(-s * 0.72, 0, s * 0.56, s * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 0.05, 0, s * 0.38, s * 0.27, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s * 0.58, 0, s * 0.22, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.74, side * s * 0.08);
        ctx.lineTo(s * 0.98, side * s * 0.24);
        ctx.stroke();
      }
      ctx.restore();

      // Clear minimal caption showing the angle in degrees
      const deg = Math.round((((ringAng * 180) / Math.PI) % 360 + 360) % 360);
      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "center";
      ctx.fillText(`heading ${deg}°  ·  ring activity bump`, cx, h * 0.92);
    };
  }

  // --- 3. Classical Hopfield network: synced 3x3 pattern ("H") + 9-neuron symmetric graph + E(σ) ---
  function initHopfield(canvas) {
    const S = 3;
    const N = S * S;
    // Stored 3x3 binary pattern "H" (+1 filled, -1 hollow)
    const xi = [
       1, -1,  1,
       1,  1,  1,
       1, -1,  1,
    ];

    let spins = [];
    let history = [];
    let stepTimer = 0;
    let pauseTimer = 0;
    let activeIdx = -1;

    // Exact Hebbian Hopfield energy (normalized to [-1, 0])
    const energyOf = (s) => {
      let dot = 0;
      for (let i = 0; i < N; i++) dot += xi[i] * s[i];
      return -(dot * dot - N) / (N * N - N);
    };

    const randomize = () => {
      // Uniform random binary spins (-1 or +1), avoiding already-settled states
      for (let tries = 0; tries < 20; tries++) {
        spins = Array.from({ length: N }, () => (Math.random() < 0.5 ? 1 : -1));
        let dot = 0;
        for (let i = 0; i < N; i++) dot += xi[i] * spins[i];
        // Keep genuine random init with positive overlap so it settles to H (and needs >=2 flips)
        if (dot >= 1 && dot <= N - 4) break;
      }
      history = [energyOf(spins)];
      stepTimer = 0;
      pauseTimer = 0;
      activeIdx = -1;
    };
    randomize();

    canvas.addEventListener("pointerdown", () => randomize());

    return (ctx, w, h, dt, pal) => {
      if (!reduceMotion.matches) {
        const curE = energyOf(spins);
        if (curE > -0.999) {
          stepTimer += dt;
          if (stepTimer > 0.52) {
            stepTimer = 0;
            let dot = 0;
            for (let i = 0; i < N; i++) dot += xi[i] * spins[i];
            const wrong = [];
            for (let i = 0; i < N; i++) {
              const field = xi[i] * (dot - xi[i] * spins[i]);
              const target = field >= 0 ? 1 : -1;
              if (spins[i] !== target) wrong.push({ i, target });
            }
            if (wrong.length) {
              const pick = wrong[Math.floor(Math.random() * wrong.length)];
              spins[pick.i] = pick.target;
              activeIdx = pick.i;
              history.push(energyOf(spins));
            }
          }
        } else {
          activeIdx = -1;
          pauseTimer += dt;
          if (pauseTimer > 2.6) randomize();
        }
      }

      const lcx = w * 0.28;

      // Top-left: synced 3x3 binary pattern ("H")
      const gridSize = Math.min(w * 0.14, h * 0.23);
      const cell = gridSize / S;
      const gx0 = lcx - gridSize * 0.5;
      const gy0 = h * 0.08;

      for (let r = 0; r < S; r++) {
        for (let c = 0; c < S; c++) {
          const idx = r * S + c;
          const x = gx0 + c * cell;
          const y = gy0 + r * cell;
          const pad = 1.6;
          const on = spins[idx] > 0;

          ctx.fillStyle = on ? pal.ink : pal.bg;
          ctx.fillRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2);

          ctx.strokeStyle = idx === activeIdx ? pal.ink : pal.faint;
          ctx.lineWidth = idx === activeIdx ? 2 : 1;
          ctx.strokeRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2);
        }
      }

      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "left";
      ctx.fillText("pattern", gx0 + gridSize + 10, gy0 + gridSize * 0.5 + 4);

      // Subtle hairline connector between 3x3 pattern and 9-neuron graph
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lcx, gy0 + gridSize + 4);
      ctx.lineTo(lcx, h * 0.4);
      ctx.stroke();

      // Bottom-left: 9-neuron symmetric network (+ / -)
      const gcy = h * 0.63;
      const rad = Math.min(w * 0.16, h * 0.21);
      const pos = Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2 - Math.PI / 2;
        return { x: lcx + Math.cos(a) * rad, y: gcy + Math.sin(a) * rad };
      });

      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const same = xi[i] * xi[j] > 0;
          const highlight = i === activeIdx || j === activeIdx;
          ctx.strokeStyle = highlight ? pal.ink : pal.faint;
          ctx.lineWidth = highlight ? 1.3 : 0.85;
          ctx.globalAlpha = highlight ? 0.65 : same ? 0.75 : 0.32;
          ctx.setLineDash(same ? [] : [2, 3]);
          ctx.beginPath();
          ctx.moveTo(pos[i].x, pos[i].y);
          ctx.lineTo(pos[j].x, pos[j].y);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      for (let i = 0; i < N; i++) {
        const p = pos[i];
        const rNode = i === activeIdx ? 10 : 8.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rNode, 0, Math.PI * 2);
        ctx.fillStyle = spins[i] > 0 ? pal.ink : pal.bg;
        ctx.fill();
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = i === activeIdx ? 2 : 1.25;
        ctx.stroke();

        ctx.font = "600 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = spins[i] > 0 ? pal.bg : pal.ink;
        ctx.fillText(spins[i] > 0 ? "+" : "−", p.x, p.y + 3.5);
      }

      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "center";
      ctx.fillText("9 symmetric neurons (Wij = Wji)", lcx, h * 0.9);

      // Right: Energy E(σ) stepping strictly downward
      const ex0 = w * 0.59;
      const ex1 = w * 0.91;
      const eyTop = h * 0.22;
      const eyBot = h * 0.74;

      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ex0, eyTop);
      ctx.lineTo(ex0, eyBot);
      ctx.lineTo(ex1, eyBot);
      ctx.stroke();

      ctx.font = serifFont;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = "right";
      ctx.fillText("E(σ)", ex0 - 8, eyTop + 8);

      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "center";
      ctx.fillText("neuron updates", (ex0 + ex1) * 0.5, eyBot + 18);

      const maxSteps = Math.max(4, history.length - 1);
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      history.forEach((eVal, idx) => {
        const x = ex0 + (idx / maxSteps) * (ex1 - ex0);
        const y = eyTop + (-eVal) * (eyBot - eyTop - 10) + 5;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      history.forEach((eVal, idx) => {
        const x = ex0 + (idx / maxSteps) * (ex1 - ex0);
        const y = eyTop + (-eVal) * (eyBot - eyTop - 10) + 5;
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(x, y, idx === history.length - 1 ? 3.8 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      const settled = energyOf(spins) <= -0.999;
      ctx.font = labelFont;
      ctx.fillStyle = settled ? pal.ink : pal.muted;
      ctx.textAlign = "center";
      ctx.fillText(
        settled ? "settled on H · click to randomize" : "random init · each flip lowers E",
        (ex0 + ex1) * 0.5,
        h * 0.9
      );
    };
  }

  // --- 4. Associative memory: masked/noisy cue recovering into stored Cat or House ---
  function initRecall(canvas) {
    let ballX = -0.14;
    let ballV = 0;
    let wait = 0;

    const CAT = [
      [1, 0, 0, 0, 0, 0, 1],
      [1, 1, 0, 0, 0, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 0, 1, 1, 1, 0, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 0, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
    ];

    const HOUSE = [
      [0, 0, 0, 1, 0, 0, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 1, 1, 0, 1, 1, 0],
      [0, 1, 1, 0, 1, 1, 0],
    ];

    const NOISE = [
      [0.35, 0.1, 0.2, 0.05, 0.25, 0.1, 0.3],
      [0.15, 0.3, 0.1, 0.2, 0.1, 0.25, 0.15],
      [0.2, 0.15, 0.3, 0.1, 0.2, 0.15, 0.25],
      [0.1, 0.35, 0.15, 0.25, 0.1, 0.3, 0.15],
      [0.25, 0.1, 0.2, 0.15, 0.3, 0.1, 0.2],
      [0.15, 0.25, 0.1, 0.3, 0.15, 0.2, 0.1],
      [0.2, 0.1, 0.25, 0.15, 0.2, 0.1, 0.25],
    ];

    const drawGrid = (ctx, grid, cx, cy, size, pal, clean = 1, alpha = 1) => {
      const n = 7;
      const cell = size / n;
      const x0 = cx - size / 2;
      const y0 = cy - size / 2;

      if (clean < 0.99) {
        ctx.strokeStyle = pal.faint;
        ctx.lineWidth = 1;
        ctx.strokeRect(x0 - 3, y0 - 3, size + 6, size + 6);
      }

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const target = grid[r][c];
          let val = target;
          if (clean < 0.99) {
            if (r >= 4) {
              val = target * Math.max(0, (clean - 0.15) / 0.85);
            } else {
              const noisy = target * 0.55 + NOISE[r][c] * 0.65;
              val = noisy * (1 - clean) + target * clean;
            }
          }
          if (val > 0.04) {
            ctx.fillStyle = pal.ink;
            ctx.globalAlpha = Math.min(1, val) * alpha;
            ctx.fillRect(x0 + c * cell + 0.4, y0 + r * cell + 0.4, cell - 0.8, cell - 0.8);
          }
        }
      }

      if (clean < 0.55) {
        ctx.fillStyle = pal.muted;
        ctx.globalAlpha = (1 - clean / 0.55) * 0.22;
        ctx.fillRect(x0, y0 + 4 * cell, size, 3 * cell);
      }
      ctx.globalAlpha = 1;
    };

    const m = Math.sqrt(0.48);
    const energy = (u) => {
      const d = u * u - 0.48;
      return d * d;
    };
    const dEnergy = (u) => 4 * u * (u * u - 0.48);

    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      ballX = Math.max(-0.98, Math.min(0.98, (px - 0.5) / 0.36));
      ballV = 0;
      wait = 0;
    });

    return (ctx, w, h, dt, pal) => {
      const cx = w * 0.5;
      const halfW = w * 0.34;
      const baseY = h * 0.64;
      const ampY = h * 0.44;

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const u = -1.04 + (2.08 * i) / 140;
        const x = cx + u * halfW;
        const y = baseY - energy(u) * ampY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const refSize = Math.max(20, Math.min(26, w * 0.048));
      drawGrid(ctx, CAT, cx - m * halfW, baseY + refSize * 0.9, refSize, pal, 1, 0.58);
      drawGrid(ctx, HOUSE, cx + m * halfW, baseY + refSize * 0.9, refSize, pal, 1, 0.58);

      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "center";
      ctx.fillText("stored memories", cx, h * 0.92);

      if (!reduceMotion.matches) {
        const force = -dEnergy(ballX) * 1.9 - 1.9 * ballV;
        ballV += force * dt;
        ballX += ballV * dt;
        if (Math.abs(ballV) < 0.015 && Math.abs(dEnergy(ballX)) < 0.04) {
          wait += dt;
          if (wait > 2.2) {
            const side = ballX < 0 ? 1 : -1;
            ballX = side * (0.1 + Math.random() * 0.2);
            ballV = 0;
            wait = 0;
          }
        }
      }

      const bx = cx + ballX * halfW;
      const by = baseY - energy(ballX) * ampY - 5;

      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const activeGrid = ballX < 0 ? CAT : HOUSE;
      const dist = Math.abs(Math.abs(ballX) - m);
      const clean = Math.max(0, Math.min(1, 1 - dist / 0.52));
      const cueSize = Math.max(28, Math.min(36, w * 0.065));
      const cueY = Math.max(cueSize * 0.72 + 16, by - cueSize * 0.92 - 12);

      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx, by - 7);
      ctx.lineTo(bx, cueY + cueSize / 2 + 5);
      ctx.stroke();

      drawGrid(ctx, activeGrid, bx, cueY, cueSize, pal, clean, 0.95);

      ctx.font = labelFont;
      ctx.fillStyle = clean > 0.85 ? pal.ink : pal.muted;
      ctx.textAlign = "center";
      ctx.fillText(clean > 0.85 ? "recalled" : "masked cue", bx, cueY - cueSize / 2 - 8);
    };
  }

  // --- 5. Inference as energy minimization: v0 -> v1 -> ... -> v* across contours ---
  function initDescent(canvas) {
    const minima = [
      { x: -0.44, y: 0.06, label: "v* (A)" },
      { x: 0.44, y: -0.06, label: "v* (B)" },
    ];
    let walker = null;

    const grad = (x, y) => {
      const beta = 4.2;
      const d1 = (x - minima[0].x) ** 2 + (y - minima[0].y) ** 2;
      const d2 = (x - minima[1].x) ** 2 + (y - minima[1].y) ** 2;
      const e1 = Math.exp(-beta * d1);
      const e2 = Math.exp(-beta * d2);
      const z = e1 + e2 + 1e-9;
      const w1 = e1 / z;
      const w2 = e2 / z;
      return {
        gx: 2 * (w1 * (x - minima[0].x) + w2 * (x - minima[1].x)),
        gy: 2 * (w1 * (y - minima[0].y) + w2 * (y - minima[1].y)),
      };
    };

    const startFrom = (x, y) => {
      walker = { x, y, x0: x, y0: y, pts: [{ x, y }], stepAcc: 0, marks: [{ x, y }], age: 0 };
    };
    startFrom(-0.12, -0.66);

    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      startFrom(Math.max(-0.88, Math.min(0.88, nx)), Math.max(-0.75, Math.min(0.75, ny)));
    });

    return (ctx, w, h, dt, pal) => {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const sx = w * 0.42;
      const sy = h * 0.4;

      // Energy contour rings
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      for (const m of minima) {
        const mx = cx + m.x * sx;
        const my = cy + m.y * sy;
        for (const r of [0.16, 0.31, 0.46]) {
          ctx.beginPath();
          ctx.ellipse(mx, my, r * sx, r * sy, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = labelFont;
        ctx.fillStyle = pal.muted;
        ctx.textAlign = "center";
        ctx.fillText(m.label, mx, my + 16);
      }

      if (walker) {
        const { gx, gy } = grad(walker.x, walker.y);
        if (!reduceMotion.matches) {
          walker.x -= gx * 0.72 * dt;
          walker.y -= gy * 0.72 * dt;
          walker.age += dt;
          walker.stepAcc += dt;
          walker.pts.push({ x: walker.x, y: walker.y });
          if (walker.stepAcc > 0.55 && Math.hypot(gx, gy) > 0.08 && walker.marks.length < 5) {
            walker.stepAcc = 0;
            walker.marks.push({ x: walker.x, y: walker.y });
          }
          if (Math.hypot(gx, gy) < 0.03 && walker.age > 3.8) {
            const side = walker.x0 < 0 ? 1 : -1;
            startFrom(side * (0.14 + Math.random() * 0.5), (Math.random() > 0.5 ? 1 : -1) * 0.62);
          }
        }

        // Trajectory curve
        if (walker.pts.length > 1) {
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          walker.pts.forEach((p, idx) => {
            const px = cx + p.x * sx;
            const py = cy + p.y * sy;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }

        // Start cue v0 (hollow circle)
        const s0x = cx + walker.x0 * sx;
        const s0y = cy + walker.y0 * sy;
        ctx.fillStyle = pal.bg;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(s0x, s0y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = labelFont;
        ctx.fillStyle = pal.muted;
        ctx.textAlign = "left";
        ctx.fillText("initial cue v₀", s0x + 8, s0y + 4);

        // Intermediate step dots
        ctx.fillStyle = pal.muted;
        walker.marks.slice(1).forEach((mk) => {
          ctx.beginPath();
          ctx.arc(cx + mk.x * sx, cy + mk.y * sy, 2.3, 0, Math.PI * 2);
          ctx.fill();
        });

        // Current state dot
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(cx + walker.x * sx, cy + walker.y * sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = labelFont;
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "center";
      ctx.fillText("iterative descent along −∇E(v)", cx, h * 0.92);
    };
  }

  // --- 6. AI <-> Brain <-> Physics: spacious static conceptual map ---
  function initTriangle() {
    const drawArrowhead = (ctx, x, y, angle, size, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-size, -size * 0.55);
      ctx.lineTo(0, 0);
      ctx.lineTo(-size, size * 0.55);
      ctx.stroke();
      ctx.restore();
    };

    return (ctx, w, h, _dt, pal) => {
      const s = Math.min(1, w / 460);
      const cx = w * 0.5;
      const cy = h * (s < 1 ? 0.54 : 0.53);
      const r = Math.min(w * (0.29 + 0.02 * s), h * (0.31 + 0.05 * s));

      const verts = [
        { label: "Brain", sub: "neural circuits", x: cx, y: cy - r },
        { label: "AI", sub: "trainable networks", x: cx - r * Math.cos(Math.PI / 6), y: cy + r * Math.sin(Math.PI / 6) },
        { label: "Physics", sub: "attractors · dynamics · fields", x: cx + r * Math.cos(Math.PI / 6), y: cy + r * Math.sin(Math.PI / 6) },
      ];

      const edges = [
        { a: 0, b: 1, text: "representations", ox: -44 * s, oy: -4 * s },
        { a: 1, b: 2, text: "energy & fields", ox: 0, oy: 16 * s },
        { a: 2, b: 0, text: "attractors & flow", ox: 46 * s, oy: -4 * s },
      ];

      const edgePx = Math.max(9.5, 12 * s);
      const titlePx = Math.max(12, 16 * s);
      const subPx = Math.max(9, 12 * s);
      const centerPx = Math.max(10.5, 13.5 * s);

      edges.forEach(({ a, b, text, ox, oy }) => {
        const va = verts[a];
        const vb = verts[b];
        const dx = vb.x - va.x;
        const dy = vb.y - va.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const pad = 18 * s;

        const x1 = va.x + ux * pad;
        const y1 = va.y + uy * pad;
        const x2 = vb.x - ux * pad;
        const y2 = vb.y - uy * pad;

        ctx.strokeStyle = pal.faint;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        const ang = Math.atan2(dy, dx);
        drawArrowhead(ctx, x2, y2, ang, 7 * s, pal.muted);
        drawArrowhead(ctx, x1, y1, ang + Math.PI, 7 * s, pal.muted);

        const mx = (va.x + vb.x) * 0.5 + ox;
        const my = (va.y + vb.y) * 0.5 + oy;
        ctx.font = `${edgePx.toFixed(1)}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
        ctx.fillStyle = pal.muted;
        ctx.textAlign = "center";
        ctx.fillText(text, mx, my);
      });

      // Quiet center label
      ctx.font = `italic ${centerPx.toFixed(1)}px 'Iowan Old Style', Georgia, serif`;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = "center";
      ctx.fillText("attractor", cx, cy - 2 * s);
      ctx.fillText("dynamics", cx, cy + 14 * s);

      // Vertices + labels
      verts.forEach((v, idx) => {
        ctx.fillStyle = pal.bg;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 5.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.textAlign = "center";
        if (idx === 0) {
          ctx.font = `500 ${titlePx.toFixed(1)}px 'Iowan Old Style', Georgia, serif`;
          ctx.fillStyle = pal.ink;
          ctx.fillText(v.label, v.x, v.y - 26 * s);
          ctx.font = `${subPx.toFixed(1)}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
          ctx.fillStyle = pal.muted;
          ctx.fillText(v.sub, v.x, v.y - 11 * s);
        } else {
          const lx = idx === 1 ? v.x - (1 - s) * 26 : v.x + (1 - s) * 26;
          ctx.font = `500 ${titlePx.toFixed(1)}px 'Iowan Old Style', Georgia, serif`;
          ctx.fillStyle = pal.ink;
          ctx.fillText(v.label, lx, v.y + 22 * s);
          ctx.font = `${subPx.toFixed(1)}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
          ctx.fillStyle = pal.muted;
          ctx.fillText(v.sub, lx, v.y + 36 * s);
        }
      });
    };
  }

  const builders = {
    phase_cover: initPhaseCover,
    loop: initLoop,
    dynamicalism: initDynamicalism,
    brain_ring: initBrainRing,
    hopfield: initHopfield,
    recall: initRecall,
    descent: initDescent,
    triangle: initTriangle,
  };

  const instances = canvases
    .map((canvas) => {
      const type = canvas.dataset.sketch;
      const build = builders[type];
      if (!build) return null;
      const host = canvas.parentElement || canvas;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      return { canvas, host, ctx: canvas.getContext("2d"), draw: build(canvas) };
    })
    .filter(Boolean);

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!document.hidden) {
      const pal = getPalette();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      for (const inst of instances) {
        const rect = inst.host.getBoundingClientRect();
        const cw = Math.min(inst.host.clientWidth, vw);
        const ch = Math.min(inst.host.clientHeight, Math.max(120, Math.round(cw * 0.75)));
        if (
          cw < 10 ||
          ch < 10 ||
          rect.right <= 0 ||
          rect.left >= vw ||
          rect.bottom <= 0 ||
          rect.top >= vh
        ) {
          continue;
        }
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const pw = Math.min(2400, Math.round(cw * dpr));
        const ph = Math.min(1800, Math.round(ch * dpr));
        if (Math.abs(inst.canvas.width - pw) > 1 || Math.abs(inst.canvas.height - ph) > 1) {
          inst.canvas.width = pw;
          inst.canvas.height = ph;
        }
        inst.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        inst.ctx.clearRect(0, 0, cw, ch);
        inst.draw(inst.ctx, cw, ch, dt, pal);
      }
    }

    if (!reduceMotion.matches) {
      requestAnimationFrame(frame);
    }
  };

  requestAnimationFrame(frame);
})();
