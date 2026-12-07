(function (global) {
  'use strict';

  const PALETTES = {
    normal: ['#FDE047', '#38BDF8', '#34D399', '#FB7185', '#A78BFA', '#FBBF24'],
    rare: ['#FDE047', '#F59E0B', '#F472B6', '#C084FC', '#FFFFFF', '#38BDF8'],
    fever: ['#FF4D8D', '#FFD93D', '#6BCB77', '#4D96FF', '#C084FC', '#FF8E3C'],
    miss: ['#FB7185', '#FDA4AF', '#CBD5E1']
  };

  let canvas = null;
  let ctx = null;
  let floatLayer = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let feverActive = false;
  let feverTimer = 0;

  const particles = [];
  const rings = [];
  const orbs = [];
  const confetti = [];

  function init(canvasEl, floatLayerEl) {
    canvas = canvasEl;
    floatLayer = floatLayerEl;
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    global.addEventListener('resize', resize, { passive: true });
    global.addEventListener('orientationchange', () => setTimeout(resize, 120), { passive: true });
  }

  function resize() {
    if (!canvas || !ctx) return;
    dpr = Math.min(2, global.devicePixelRatio || 1);
    width = global.innerWidth;
    height = global.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function ensureLoop() {
    if (rafId != null) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function burst(x, y, options = {}) {
    if (!ctx) return;
    const count = options.count || 16;
    const palette = PALETTES[options.theme || 'normal'] || PALETTES.normal;
    const speedMax = options.speed || 260;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = speedMax * (0.35 + Math.random() * 0.75);
      const shapeRoll = Math.random();
      const shape = shapeRoll < 0.45 ? 'star' : shapeRoll < 0.75 ? 'circle' : 'diamond';
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 45,
        size: (options.size || 7) * (0.65 + Math.random() * 0.75),
        color: pick(palette),
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        gravity: options.gravity != null ? options.gravity : 420,
        shape
      });
    }

    if (options.ring !== false) {
      rings.push({
        x,
        y,
        radius: 10,
        maxRadius: options.ringRadius || 58,
        color: options.ringColor || pick(palette),
        life: 0,
        maxLife: 0.38
      });
    }
    ensureLoop();
  }

  function flyOrb(fromX, fromY, toX, toY, color, onArrive) {
    if (!ctx) {
      if (onArrive) onArrive();
      return;
    }
    const ctrlX = (fromX + toX) * 0.5 + (Math.random() - 0.5) * 140;
    const ctrlY = Math.min(fromY, toY) - 60 - Math.random() * 60;
    orbs.push({
      x0: fromX,
      y0: fromY,
      cx: ctrlX,
      cy: ctrlY,
      x1: toX,
      y1: toY,
      t: 0,
      duration: 0.44,
      color: color || '#FDE047',
      size: 8,
      onArrive
    });
    ensureLoop();
  }

  function blockClearBurst() {
    if (!ctx) return;
    const leftX = width * 0.16;
    const rightX = width * 0.84;
    const y = height * 0.32;
    burst(leftX, y, { count: 24, theme: 'rare', speed: 340, size: 9, ringRadius: 85 });
    burst(rightX, y, { count: 24, theme: 'fever', speed: 340, size: 9, ringRadius: 85 });
  }

  function celebrate(count = 110) {
    if (!ctx) return;
    const palette = PALETTES.fever;
    for (let i = 0; i < count; i++) {
      const fromSide = i < 36;
      let x, y, vx, vy;
      if (fromSide) {
        const left = i % 2 === 0;
        x = left ? width * 0.04 : width * 0.96;
        y = height * (0.5 + Math.random() * 0.25);
        vx = (left ? 1 : -1) * (180 + Math.random() * 340);
        vy = -(420 + Math.random() * 380);
      } else {
        x = Math.random() * width;
        y = -20 - Math.random() * height * 0.45;
        vx = (Math.random() - 0.5) * 120;
        vy = 90 + Math.random() * 190;
      }
      confetti.push({
        x,
        y,
        vx,
        vy,
        w: 7 + Math.random() * 8,
        h: 5 + Math.random() * 6,
        color: pick(palette),
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 4 + Math.random() * 5,
        life: 0,
        maxLife: 2.6 + Math.random() * 1.8
      });
    }
    ensureLoop();
  }

  function setFever(active) {
    feverActive = Boolean(active);
    if (feverActive) ensureLoop();
  }

  function floatingText(x, y, text, variant = 'score') {
    if (!floatLayer) return;
    const el = document.createElement('div');
    el.className = `float-pop float-pop--${variant}`;
    el.textContent = text;
    const clampedX = Math.max(70, Math.min(global.innerWidth - 70, x));
    const clampedY = Math.max(46, Math.min(global.innerHeight - 40, y));
    el.style.left = clampedX + 'px';
    el.style.top = clampedY + 'px';
    floatLayer.appendChild(el);
    el.addEventListener('animationend', () => el.remove(), { once: true });
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 1200);
  }

  function drawStar(c, x, y, outerR, innerR, points) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  }

  function tick(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    if (feverActive) {
      feverTimer += dt;
      if (feverTimer > 0.14) {
        feverTimer = 0;
        const edge = Math.random() < 0.5;
        particles.push({
          x: edge ? (Math.random() < 0.5 ? Math.random() * 36 : width - Math.random() * 36) : Math.random() * width,
          y: edge ? Math.random() * height : (Math.random() < 0.5 ? 20 : height - 20),
          vx: (Math.random() - 0.5) * 40,
          vy: -35 - Math.random() * 45,
          size: 5 + Math.random() * 5,
          color: pick(PALETTES.fever),
          alpha: 0.9,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 5,
          gravity: -10,
          shape: 'star'
        });
      }
    }

    // Rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        rings.splice(i, 1);
        continue;
      }
      const p = r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - p, 3);
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.75;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(1, (1 - p) * 5);
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius + (r.maxRadius - r.radius) * ease, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rotation += pt.vRot * dt;
      const p = pt.life / pt.maxLife;
      const alpha = (1 - p * p) * pt.alpha;
      const s = pt.size * (1 - p * 0.35);

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rotation);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'star') {
        drawStar(ctx, 0, 0, s, s * 0.45, 5);
      } else if (pt.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.72, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.72, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Flying orbs
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.t += dt / o.duration;
      if (o.t >= 1) {
        const cb = o.onArrive;
        orbs.splice(i, 1);
        if (cb) cb();
        continue;
      }
      const u = 1 - o.t;
      const x = u * u * o.x0 + 2 * u * o.t * o.cx + o.t * o.t * o.x1;
      const y = u * u * o.y0 + 2 * u * o.t * o.cy + o.t * o.t * o.y1;

      ctx.save();
      ctx.fillStyle = o.color;
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x, y, o.size * (1 - o.t * 0.3), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x - 1.5, y - 1.5, o.size * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.life += dt;
      if (c.life >= c.maxLife || c.y > height + 40) {
        confetti.splice(i, 1);
        continue;
      }
      c.vy += 320 * dt;
      c.vx *= 0.99;
      c.wobble += c.wobbleSpeed * dt;
      c.x += (c.vx + Math.sin(c.wobble) * 45) * dt;
      c.y += c.vy * dt;
      c.rot += c.vRot * dt;
      const p = c.life / c.maxLife;

      ctx.save();
      ctx.globalAlpha = p > 0.78 ? (1 - p) / 0.22 : 1;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(1, Math.cos(c.wobble));
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    if (particles.length > 0 || rings.length > 0 || orbs.length > 0 || confetti.length > 0 || feverActive) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function clearAll() {
    particles.length = 0;
    rings.length = 0;
    orbs.length = 0;
    confetti.length = 0;
    feverActive = false;
    if (ctx) ctx.clearRect(0, 0, width, height);
    if (floatLayer) floatLayer.innerHTML = '';
  }

  global.PrimeGameEffects = {
    init,
    burst,
    flyOrb,
    blockClearBurst,
    celebrate,
    setFever,
    floatingText,
    clearAll
  };
})(window);
