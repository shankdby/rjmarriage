(function () {
  "use strict";

  const cfg = window.WEDDING_CONFIG || {};

  const PINNED_COUNTRIES = [
    ["India", "+91"],
    ["United States", "+1"],
    ["Singapore", "+65"],
    ["United Kingdom", "+44"],
    ["United Arab Emirates", "+971"],
  ];

  const ALL_COUNTRIES = [
    ["Australia", "+61"], ["Canada", "+1"], ["France", "+33"], ["Germany", "+49"],
    ["Hong Kong", "+852"], ["India", "+91"], ["Indonesia", "+62"], ["Italy", "+39"],
    ["Japan", "+81"], ["Malaysia", "+60"], ["Nepal", "+977"], ["Netherlands", "+31"],
    ["New Zealand", "+64"], ["Oman", "+968"], ["Qatar", "+974"], ["Saudi Arabia", "+966"],
    ["Singapore", "+65"], ["South Africa", "+27"], ["Spain", "+34"], ["Sri Lanka", "+94"],
    ["Switzerland", "+41"], ["Thailand", "+66"], ["United Arab Emirates", "+971"],
    ["United Kingdom", "+44"], ["United States", "+1"],
  ];

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function syncCanvasSize(container, canvas) {
    function resize() {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(resize).observe(container);
    } else {
      window.addEventListener("resize", resize, { passive: true });
    }
  }

  /* ---------------- 1. Dock, Hero, Countdown & Clip-Path Scroll Reveal ---------------- */
  function renderHeroAndDock() {
    if (cfg.pageTitle) document.title = cfg.pageTitle;
    const c = cfg.couple || {};
    document.getElementById("brand-crest").textContent = c.monogram || "K & M";
    document.getElementById("hero-dates").textContent = c.datesLabel || "";
    document.getElementById("hero-venue").textContent = c.venueLabel || "";
    document.getElementById("hashtag-btn").textContent = c.hashtag || "";
    document.getElementById("hero-names").innerHTML = `${c.firstPartner || "Kabir"} <span class="amp">&amp;</span><br />${c.secondPartner || "Meera"}`;

    const dockRoot = document.getElementById("dock-links");
    (cfg.dockNav || []).forEach((item, idx) => {
      const a = el("a", idx === 0 ? "active" : "", item.label);
      a.href = "#" + item.id;
      a.dataset.section = item.id;
      dockRoot.appendChild(a);
    });
  }

  function startCountdown() {
    const target = new Date((cfg.couple && cfg.couple.countdownTargetIso) || "2027-11-21T10:00:00+05:30").getTime();
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");

    function tick() {
      const diff = Math.max(0, target - Date.now());
      dEl.textContent = pad2(Math.floor(diff / 86400000));
      hEl.textContent = pad2(Math.floor((diff % 86400000) / 3600000));
      mEl.textContent = pad2(Math.floor((diff % 3600000) / 60000));
      sEl.textContent = pad2(Math.floor((diff % 60000) / 1000));
    }
    tick();
    setInterval(tick, 1000);
  }

  function setupHashtagCopy() {
    const btn = document.getElementById("hashtag-btn");
    const toast = document.getElementById("copied-toast");
    let timer = null;
    btn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(btn.textContent.trim());
        }
      } catch (_) {}
      toast.classList.add("show");
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove("show"), 1500);
    });
  }

  function setupClipPathScrollReveals() {
    const targets = document.querySelectorAll(".clip-reveal-scroll");
    if (typeof IntersectionObserver === "undefined") {
      targets.forEach((t) => t.classList.add("revealed"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("revealed");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    targets.forEach((t) => io.observe(t));
  }

  /* ---------------- Effect #1: Liquid Cursor Reveal Portal ---------------- */
  function setupLiquidPortal() {
    const portal = document.getElementById("liquid-portal");
    const canvas = document.getElementById("liquid-overlay");
    const nightImg = document.getElementById("portal-night");
    syncCanvasSize(portal, canvas);
    const ctx = canvas.getContext("2d");

    const trail = [];
    let pointer = null;
    let lockedNight = false;
    let expandRadius = 0;
    let time = 0;

    function addBlob(x, y, r) {
      trail.push({ x, y, r, life: 1, wobblePhase: Math.random() * Math.PI * 2 });
      if (trail.length > 26) trail.shift();
    }

    function drawWobblyBlob(cx, cy, baseR, phase) {
      const steps = 20;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (Math.PI * 2 * i) / steps;
        const wave = Math.sin(a * 3 + time * 0.08 + phase) * (baseR * 0.14) + Math.cos(a * 5 - time * 0.05) * (baseR * 0.07);
        const rad = Math.max(4, baseR + wave);
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    function render() {
      time++;
      const rect = portal.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";

      if (pointer) {
        addBlob(pointer.x, pointer.y, 78);
      }

      if (lockedNight) {
        expandRadius = Math.min(Math.hypot(w, h), expandRadius + 26);
      } else {
        expandRadius = Math.max(0, expandRadius - 26);
      }

      const hasMask = trail.length > 0 || expandRadius > 1;
      if (hasMask && nightImg.complete) {
        ctx.fillStyle = "#000000";
        if (expandRadius > 1) {
          drawWobblyBlob(w * 0.5, h * 0.5, expandRadius, 0);
        }
        for (let i = trail.length - 1; i >= 0; i--) {
          const b = trail[i];
          b.life -= 0.022;
          if (b.life <= 0) {
            trail.splice(i, 1);
            continue;
          }
          drawWobblyBlob(b.x, b.y, b.r * (0.45 + 0.55 * b.life), b.wobblePhase);
        }

        ctx.globalCompositeOperation = "source-in";
        ctx.drawImage(nightImg, 0, 0, w, h);
        ctx.globalCompositeOperation = "source-over";

        if (pointer) {
          ctx.strokeStyle = "rgba(230, 189, 121, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, 78, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      requestAnimationFrame(render);
    }

    portal.addEventListener("pointermove", (e) => {
      const r = portal.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    portal.addEventListener("pointerleave", () => {
      pointer = null;
    });
    portal.addEventListener("click", () => {
      lockedNight = !lockedNight;
    });
    portal.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        lockedNight = !lockedNight;
      }
    });

    requestAnimationFrame(render);
  }

  /* ---------------- Effect #4: Crisp Monogram Seal + Particle Disintegration ---------------- */
  function setupDisintegrationSeal() {
    const canvas = document.getElementById("seal-canvas");
    const ctx = canvas.getContext("2d");
    const particles = [];
    let cssW = 340;
    let cssH = 104;
    let activeDisintegration = false;

    function drawCrispCrest(targetCtx, width, height) {
      targetCtx.strokeStyle = "#e6bd79";
      targetCtx.lineWidth = 1.8;
      targetCtx.beginPath();
      targetCtx.arc(54, height / 2, 32, 0, Math.PI * 2);
      targetCtx.stroke();

      targetCtx.strokeStyle = "rgba(230, 189, 121, 0.45)";
      targetCtx.lineWidth = 1;
      targetCtx.beginPath();
      targetCtx.arc(54, height / 2, 37, 0, Math.PI * 2);
      targetCtx.stroke();

      targetCtx.fillStyle = "#b84a39";
      targetCtx.beginPath();
      targetCtx.arc(54, height / 2, 25, 0, Math.PI * 2);
      targetCtx.fill();

      targetCtx.fillStyle = "#faf6f0";
      targetCtx.font = '500 16px "Fraunces", Georgia, serif';
      targetCtx.textAlign = "center";
      targetCtx.textBaseline = "middle";
      targetCtx.fillText("K · M", 54, height / 2 + 1);

      targetCtx.textAlign = "left";
      targetCtx.fillStyle = "#e6bd79";
      targetCtx.font = '500 20px "Fraunces", Georgia, serif';
      targetCtx.fillText("21 · 11 · 2027", 108, height / 2 - 10);

      targetCtx.fillStyle = "rgba(250, 246, 240, 0.85)";
      targetCtx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      targetCtx.fillText("UDAIPUR PALACE", 108, height / 2 + 14);
    }

    function buildParticles() {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(240, Math.floor(rect.width));
      cssH = Math.max(92, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = cssW;
      off.height = cssH;
      const octx = off.getContext("2d");
      drawCrispCrest(octx, cssW, cssH);

      const img = octx.getImageData(0, 0, cssW, cssH).data;
      particles.length = 0;
      const step = 2;
      for (let y = 0; y < cssH; y += step) {
        for (let x = 0; x < cssW; x += step) {
          const idx = (y * cssW + x) * 4;
          if (img[idx + 3] > 80) {
            particles.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              color: `rgb(${img[idx]}, ${img[idx + 1]}, ${img[idx + 2]})`,
            });
          }
        }
      }
    }

    function scatter(cx, cy, power) {
      activeDisintegration = true;
      particles.forEach((p) => {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.max(10, Math.hypot(dx, dy));
        if (dist < 140) {
          const force = ((140 - dist) / 140) * power;
          p.vx += (dx / dist) * force + (Math.random() - 0.5) * 4;
          p.vy += (dy / dist) * force + (Math.random() - 0.5) * 4;
        }
      });
    }

    function loop() {
      ctx.clearRect(0, 0, cssW, cssH);
      if (!activeDisintegration) {
        drawCrispCrest(ctx, cssW, cssH);
      } else {
        let maxMotion = 0;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.vx += (p.ox - p.x) * 0.085;
          p.vy += (p.oy - p.y) * 0.085;
          p.vx *= 0.84;
          p.vy *= 0.84;
          p.x += p.vx;
          p.y += p.vy;
          const m = Math.abs(p.ox - p.x) + Math.abs(p.oy - p.y) + Math.abs(p.vx) + Math.abs(p.vy);
          if (m > maxMotion) maxMotion = m;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, 1.8, 1.8);
        }
        if (maxMotion < 0.45) {
          activeDisintegration = false;
        }
      }
      requestAnimationFrame(loop);
    }

    canvas.addEventListener("click", (e) => {
      const r = canvas.getBoundingClientRect();
      scatter(e.clientX - r.left, e.clientY - r.top, 28);
    });

    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      scatter(e.clientX - r.left, e.clientY - r.top, 9);
    });

    buildParticles();
    window.addEventListener("resize", buildParticles, { passive: true });
    requestAnimationFrame(loop);
  }

  /* ---------------- Effect #2: 3D Page Flythrough ---------------- */
  function renderFlythroughStory() {
    const stage = document.getElementById("flythrough-stage");
    (cfg.storyChapters || []).forEach((ch) => {
      const card = el("article", "fly-card");
      card.appendChild(el("div", "fly-num", ch.num));
      card.appendChild(el("div", "fly-era", ch.era));
      card.appendChild(el("h3", "", ch.title));
      card.appendChild(el("p", "", ch.text));
      stage.appendChild(card);
    });
  }

  function updateFlythroughDepth() {
    const cards = document.querySelectorAll(".fly-card");
    const vh = window.innerHeight || 800;
    cards.forEach((card, idx) => {
      const r = card.getBoundingClientRect();
      const centerDist = (r.top + r.height / 2 - vh * 0.5) / vh;
      const clamped = Math.max(-1, Math.min(1, centerDist));
      const z = -Math.abs(clamped) * 95;
      const rotX = clamped * -9;
      const rotY = (idx - 1) * clamped * 5;
      card.style.transform = `translateZ(${z.toFixed(1)}px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
    });
  }

  /* ---------------- Effect #3: Object Click Momentum Desk ---------------- */
  function setupMomentumDesk() {
    const desk = document.getElementById("momentum-desk");
    const items = cfg.keepsakes || [];
    const bodies = [];

    items.forEach((item, idx) => {
      const node = el("div", "keepsake-obj");
      const icon = el("span", "keepsake-icon", item.icon);
      icon.style.background = item.accent;
      node.appendChild(icon);
      node.appendChild(el("div", "keepsake-title", item.title));
      node.appendChild(el("div", "keepsake-sub", item.subtitle));
      desk.appendChild(node);

      const deskW = Math.max(320, desk.clientWidth);
      const startX = Math.min(deskW - 190, 26 + idx * Math.max(70, (deskW - 230) / 3));
      const startY = idx % 2 === 0 ? 34 : 112;

      const body = {
        el: node,
        x: Math.max(12, startX),
        y: startY,
        vx: 0,
        vy: 0,
        angle: (idx - 1.5) * 4,
        va: 0,
        dragging: false,
        lastX: 0,
        lastY: 0,
        lastT: 0,
      };
      bodies.push(body);

      node.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        body.dragging = true;
        body.vx = 0;
        body.vy = 0;
        body.va = 0;
        body.lastX = e.clientX;
        body.lastY = e.clientY;
        body.lastT = performance.now();
        node.setPointerCapture(e.pointerId);
        // Bring grabbed object on top
        bodies.forEach((b) => (b.el.style.zIndex = "1"));
        node.style.zIndex = "5";
      });

      node.addEventListener("pointermove", (e) => {
        if (!body.dragging) return;
        const now = performance.now();
        const dt = Math.max(8, now - body.lastT);
        const dx = e.clientX - body.lastX;
        const dy = e.clientY - body.lastY;

        body.x += dx;
        body.y += dy;
        body.vx = (dx / dt) * 16;
        body.vy = (dy / dt) * 16;
        body.va = dx * 0.14;

        body.lastX = e.clientX;
        body.lastY = e.clientY;
        body.lastT = now;
      });

      const release = () => {
        if (!body.dragging) return;
        body.dragging = false;
        // Give a little playful pop if merely clicked without dragging
        if (Math.hypot(body.vx, body.vy) < 1.2) {
          body.vx = (Math.random() - 0.5) * 14;
          body.vy = -5 - Math.random() * 6;
          body.va = (Math.random() - 0.5) * 5;
        }
      };
      node.addEventListener("pointerup", release);
      node.addEventListener("pointercancel", release);
    });

    function tick() {
      const maxW = desk.clientWidth;
      const maxH = desk.clientHeight;

      bodies.forEach((b) => {
        const w = b.el.offsetWidth || 176;
        const h = b.el.offsetHeight || 110;

        if (!b.dragging) {
          b.x += b.vx;
          b.y += b.vy;
          b.angle += b.va;
          b.vx *= 0.955;
          b.vy *= 0.955;
          b.va *= 0.94;

          if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx) * 0.72; }
          if (b.x > maxW - w - 8) { b.x = Math.max(8, maxW - w - 8); b.vx = -Math.abs(b.vx) * 0.72; }
          if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy) * 0.72; }
          if (b.y > maxH - h - 8) { b.y = Math.max(8, maxH - h - 8); b.vy = -Math.abs(b.vy) * 0.72; }
        }

        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
      });
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ---------------- Effect #5 (Genie Scroll) & Effect #6 (3D Flip Cards) + FX ---------------- */
  function drawFlower(ctx, radius, color, centerColor) {
    const petals = 7;
    ctx.fillStyle = color;
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / petals);
      ctx.beginPath();
      ctx.ellipse(radius * 0.55, 0, radius * 0.45, radius * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  function setupHaldiCardFx(face, canvas) {
    const ctx = canvas.getContext("2d");
    const particles = [];
    let rafId = null;

    function burst(x, y, hex, count) {
      const colors = [hex, "#ffe879", "#ffd23f", "#f59e0b", "#d97706"];
      for (let i = 0; i < count; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.3;
        const spd = 2.2 + Math.random() * 5.2;
        particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1,
          size: 4 + Math.random() * 6,
          flower: i % 3 === 0,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.16,
          color: colors[i % colors.length],
          alpha: 1,
        });
      }
      if (!rafId) loop();
    }

    function loop() {
      const r = face.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.13;
        p.rot += p.vrot;
        p.alpha -= 0.012;
        if (p.alpha <= 0 || p.y > r.height + 20) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.flower) drawFlower(ctx, p.size * 1.2, p.color, "#9c4200");
        else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (particles.length > 0) rafId = requestAnimationFrame(loop);
      else {
        ctx.clearRect(0, 0, r.width, r.height);
        rafId = null;
      }
    }

    face.querySelectorAll(".swatch-chip").forEach((chip) => {
      const trigger = () => {
        const fr = face.getBoundingClientRect();
        const cr = chip.getBoundingClientRect();
        burst(cr.left - fr.left + 12, cr.top - fr.top + 10, chip.dataset.hex, 30);
      };
      chip.addEventListener("pointerenter", trigger);
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        trigger();
      });
    });

    face.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const r = face.getBoundingClientRect();
      burst(e.clientX - r.left, e.clientY - r.top, "#f59e0b", 34);
    });
  }

  function setupSangeetConstellationFx(face, underCanvas) {
    const ctx = underCanvas.getContext("2d");
    const stars = Array.from({ length: 65 }, () => ({
      rx: Math.random(),
      ry: Math.random(),
      r: 0.9 + Math.random() * 1.5,
      p: Math.random() * Math.PI * 2,
    }));
    let ptr = null;
    let visible = false;
    let rafId = null;

    function loop() {
      const r = face.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      const near = [];
      stars.forEach((s) => {
        s.p += 0.025;
        const sx = s.rx * r.width;
        const sy = s.ry * r.height;
        const tw = 0.28 + 0.4 * (0.5 + 0.5 * Math.sin(s.p));
        let glow = 0;
        if (ptr) {
          const d = Math.hypot(ptr.x - sx, ptr.y - sy);
          if (d < 130) {
            glow = 1 - d / 130;
            near.push({ x: sx, y: sy, glow });
          }
        }
        if (glow > 0.1) {
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 14 + glow * 14);
          g.addColorStop(0, `rgba(255, 245, 214, ${0.55 * glow})`);
          g.addColorStop(1, "rgba(230, 189, 121, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, 14 + glow * 14, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = glow > 0.2 ? "#fff4d2" : "#ffffff";
        ctx.globalAlpha = Math.min(1, tw + glow * 0.7);
        ctx.beginPath();
        ctx.arc(sx, sy, s.r + glow * 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      for (let i = 0; i < near.length; i++) {
        for (let j = i + 1; j < near.length; j++) {
          const d = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y);
          if (d < 95) {
            ctx.strokeStyle = `rgba(230, 189, 121, ${(1 - d / 95) * 0.5})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(near[i].x, near[i].y);
            ctx.lineTo(near[j].x, near[j].y);
            ctx.stroke();
          }
        }
      }
      if (visible) rafId = requestAnimationFrame(loop);
      else rafId = null;
    }

    face.addEventListener("pointermove", (e) => {
      const r = face.getBoundingClientRect();
      ptr = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    face.addEventListener("pointerleave", () => (ptr = null));

    if (typeof IntersectionObserver !== "undefined") {
      new IntersectionObserver((en) => {
        visible = en[0].isIntersecting;
        if (visible && !rafId) rafId = requestAnimationFrame(loop);
      }).observe(face);
    } else {
      visible = true;
      rafId = requestAnimationFrame(loop);
    }
  }

  function setupAfterSpotlightsFx(face, underCanvas, overCanvas) {
    const uCtx = underCanvas.getContext("2d");
    const oCtx = overCanvas.getContext("2d");
    const colors = ["#39ff14", "#ff2bd6", "#00e5ff", "#e6bd79"];
    const bits = Array.from({ length: 26 }, (_, i) => ({
      rx: Math.random(),
      ry: Math.random(),
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(0.25 + Math.random() * 0.45),
      size: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      color: colors[i % colors.length],
    }));
    let ratio = 0.5;
    let target = 0.5;
    let strobe = 0;
    let visible = false;
    let rafId = null;

    function burstNeon(x, y, hex) {
      for (let i = 0; i < 24; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * 4.2;
        bits.push({
          px: x,
          py: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 4 + Math.random() * 4,
          rot: Math.random() * Math.PI,
          color: i % 2 === 0 ? hex : colors[i % colors.length],
          alpha: 1,
          transient: true,
        });
      }
      strobe = 1;
    }

    function beam(ox, tx, h, rgba, spread) {
      const g = uCtx.createLinearGradient(ox, 0, tx, h);
      g.addColorStop(0, rgba);
      g.addColorStop(1, "rgba(0,0,0,0)");
      uCtx.fillStyle = g;
      uCtx.beginPath();
      uCtx.moveTo(ox - 16, 0);
      uCtx.lineTo(ox + 16, 0);
      uCtx.lineTo(tx + spread, h);
      uCtx.lineTo(tx - spread, h);
      uCtx.closePath();
      uCtx.fill();
    }

    function loop() {
      const r = face.getBoundingClientRect();
      ratio += (target - ratio) * 0.09;
      strobe = Math.max(0, strobe - 0.03);
      const boost = 0.16 + strobe * 0.14;
      uCtx.clearRect(0, 0, r.width, r.height);
      beam(r.width * 0.18, r.width * (0.2 + ratio * 0.65), r.height, `rgba(255,43,214,${boost})`, r.width * 0.16);
      beam(r.width * 0.55, r.width * (0.15 + ratio * 0.6), r.height, `rgba(0,229,255,${boost})`, r.width * 0.15);
      beam(r.width * 0.88, r.width * (0.9 - ratio * 0.55), r.height, `rgba(57,255,20,${boost * 0.9})`, r.width * 0.14);

      oCtx.clearRect(0, 0, r.width, r.height);
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        if (b.px === undefined) { b.px = b.rx * r.width; b.py = b.ry * r.height; }
        b.px += b.vx;
        b.py += b.vy;
        b.rot += 0.04;
        if (b.transient) {
          b.vx *= 0.96;
          b.vy *= 0.96;
          b.alpha -= 0.022;
          if (b.alpha <= 0) { bits.splice(i, 1); continue; }
        } else {
          if (b.py < -10) { b.py = r.height + 8; b.px = Math.random() * r.width; }
        }
        oCtx.save();
        oCtx.globalAlpha = b.transient ? b.alpha : 0.65;
        oCtx.translate(b.px, b.py);
        oCtx.rotate(b.rot);
        oCtx.fillStyle = b.color;
        oCtx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size);
        oCtx.restore();
      }

      if (visible || strobe > 0) rafId = requestAnimationFrame(loop);
      else rafId = null;
    }

    face.addEventListener("pointermove", (e) => {
      const r = face.getBoundingClientRect();
      target = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    });

    face.querySelectorAll(".neon-pill").forEach((pill) => {
      const trigger = (e) => {
        if (e) e.stopPropagation();
        const fr = face.getBoundingClientRect();
        const pr = pill.getBoundingClientRect();
        burstNeon(pr.left - fr.left + pr.width / 2, pr.top - fr.top + pr.height / 2, pill.style.background);
      };
      pill.addEventListener("pointerenter", trigger);
      pill.addEventListener("click", trigger);
    });

    if (typeof IntersectionObserver !== "undefined") {
      new IntersectionObserver((en) => {
        visible = en[0].isIntersecting;
        if (visible && !rafId) rafId = requestAnimationFrame(loop);
      }).observe(face);
    } else {
      visible = true;
      rafId = requestAnimationFrame(loop);
    }
  }

  function setupPherePetalsFx(face, canvas) {
    const ctx = canvas.getContext("2d");
    const colors = ["#8fb399", "#e2a9a3", "#f3c7d0", "#e5cbb0"];
    const petals = Array.from({ length: 22 }, (_, i) => ({
      rx: Math.random(),
      ry: Math.random(),
      vx: (Math.random() - 0.5) * 0.35,
      vy: 0.35 + Math.random() * 0.5,
      size: 4.5 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      color: colors[i % colors.length],
    }));
    let ptr = null;
    let visible = false;
    let rafId = null;

    function loop() {
      const r = face.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      petals.forEach((p) => {
        if (p.px === undefined) { p.px = p.rx * r.width; p.py = p.ry * r.height; }
        if (ptr) {
          const dx = p.px - ptr.x;
          const dy = p.py - ptr.y;
          const d = Math.hypot(dx, dy);
          if (d < 85 && d > 1) {
            p.vx += (dx / d) * ((85 - d) / 85);
            p.vy += (dy / d) * ((85 - d) / 85);
          }
        }
        p.px += p.vx;
        p.py += p.vy;
        p.vx *= 0.97;
        p.vy = Math.min(1, Math.max(0.35, p.vy * 0.98 + 0.015));
        p.rot += 0.03;
        if (p.py > r.height + 10) { p.py = -8; p.px = Math.random() * r.width; }
        if (p.px < -10) p.px = r.width + 8;
        if (p.px > r.width + 10) p.px = -8;

        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.translate(p.px, p.py);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      if (visible) rafId = requestAnimationFrame(loop);
      else rafId = null;
    }

    face.addEventListener("pointermove", (e) => {
      const r = face.getBoundingClientRect();
      ptr = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    face.addEventListener("pointerleave", () => (ptr = null));

    if (typeof IntersectionObserver !== "undefined") {
      new IntersectionObserver((en) => {
        visible = en[0].isIntersecting;
        if (visible && !rafId) rafId = requestAnimationFrame(loop);
      }).observe(face);
    } else {
      visible = true;
      rafId = requestAnimationFrame(loop);
    }
  }

  function setupReceptionFireworksFx(face, canvas) {
    const ctx = canvas.getContext("2d");
    const sparks = [];
    const palette = ["#e6bd79", "#ffd27a", "#ffffff", "#e2a9a3", "#7fe3c8"];
    let rafId = null;

    function launch(x, y, rays) {
      for (let i = 0; i < rays; i++) {
        const a = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.2;
        const spd = (rays > 10 ? 1.8 : 0.5) + Math.random() * (rays > 10 ? 4.8 : 1.5);
        sparks.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          color: palette[i % palette.length],
          alpha: 1,
          decay: rays > 10 ? 0.014 : 0.04,
        });
      }
      if (!rafId) loop();
    }

    function loop() {
      const r = face.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.975;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.restore();
      }
      if (sparks.length > 0) rafId = requestAnimationFrame(loop);
      else {
        ctx.clearRect(0, 0, r.width, r.height);
        rafId = null;
      }
    }

    let last = 0;
    face.addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - last < 36) return;
      last = now;
      const r = face.getBoundingClientRect();
      launch(e.clientX - r.left, e.clientY - r.top, 3);
    });

    face.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const r = face.getBoundingClientRect();
      launch(e.clientX - r.left, e.clientY - r.top, 42);
    });
  }

  function renderFlipWeekendCards() {
    const grid = document.getElementById("flip-grid");
    (cfg.events || []).forEach((ev) => {
      const slot = el("div", `flip-slot theme-${ev.theme}`);
      slot.id = `card-${ev.id}`;
      const card = el("div", "flip-card");

      // FRONT FACE
      const front = el("div", "flip-face flip-front");
      const fBody = el("div", "face-content");
      fBody.appendChild(el("div", "ev-day", `${ev.day} · ${ev.venue}`));
      fBody.appendChild(el("h3", "ev-title", ev.title));
      fBody.appendChild(el("p", "ev-teaser", ev.teaser));

      if (ev.swatches && ev.theme === "haldi") {
        const swRow = el("div", "swatches-row");
        ev.swatches.forEach((sw) => {
          const chip = el("button", "swatch-chip");
          chip.type = "button";
          chip.dataset.hex = sw.hex;
          const dot = el("span", "swatch-dot");
          dot.style.background = sw.hex;
          chip.appendChild(dot);
          chip.appendChild(el("span", "", sw.name));
          swRow.appendChild(chip);
        });
        fBody.appendChild(swRow);
      }

      if (ev.badges) {
        const nr = el("div", "neon-row");
        nr.style.marginTop = "14px";
        ev.badges.forEach((b) => {
          const pill = el("span", "neon-pill", b.label);
          pill.style.background = b.bg;
          pill.style.color = b.color;
          nr.appendChild(pill);
        });
        fBody.appendChild(nr);
      }

      front.appendChild(fBody);

      const fCtrl = el("div", "ev-controls");
      fCtrl.appendChild(el("span", "fx-hint", ev.moodTag || ""));
      const flipToBack = el("button", "flip-btn", "Attire ↻");
      flipToBack.type = "button";
      flipToBack.addEventListener("click", (e) => {
        e.stopPropagation();
        slot.classList.add("flipped");
      });
      fCtrl.appendChild(flipToBack);
      front.appendChild(fCtrl);

      // BACK FACE (Dress Code & Outfit Notes)
      const back = el("div", "flip-face flip-back");
      const bBody = el("div", "face-content");
      bBody.appendChild(el("div", "ev-day", "ATTIRE & PACKING GUIDE"));
      bBody.appendChild(el("h3", "ev-title", ev.backHeadline));
      bBody.appendChild(el("p", "ev-teaser", ev.backNotes));

      if (ev.swatches) {
        const swRow = el("div", "swatches-row");
        ev.swatches.forEach((sw) => {
          const chip = el("span", "swatch-chip");
          const dot = el("span", "swatch-dot");
          dot.style.background = sw.hex;
          chip.appendChild(dot);
          chip.appendChild(el("span", "", sw.name));
          swRow.appendChild(chip);
        });
        bBody.appendChild(swRow);
      }
      back.appendChild(bBody);

      const bCtrl = el("div", "ev-controls");
      bCtrl.appendChild(el("span", "fx-hint", ev.packingTip || ""));
      const flipToFront = el("button", "flip-btn", "↺ Back to Moment");
      flipToFront.type = "button";
      flipToFront.addEventListener("click", (e) => {
        e.stopPropagation();
        slot.classList.remove("flipped");
      });
      bCtrl.appendChild(flipToFront);
      back.appendChild(bCtrl);

      card.appendChild(front);
      card.appendChild(back);
      slot.appendChild(card);
      grid.appendChild(slot);

      // Attach interactive canvases onto front face
      const makeCanvas = (cls) => {
        const cv = el("canvas", `fx ${cls}`);
        cv.setAttribute("aria-hidden", "true");
        front.appendChild(cv);
        syncCanvasSize(front, cv);
        return cv;
      };

      if (ev.theme === "haldi") setupHaldiCardFx(front, makeCanvas("over"));
      else if (ev.theme === "sangeet") setupSangeetConstellationFx(front, makeCanvas("under"));
      else if (ev.theme === "after") setupAfterSpotlightsFx(front, makeCanvas("under"), makeCanvas("over"));
      else if (ev.theme === "phere") setupPherePetalsFx(front, makeCanvas("over"));
      else if (ev.theme === "reception") setupReceptionFireworksFx(front, makeCanvas("over"));
    });
  }

  function updateGenieScroll() {
    const slots = document.querySelectorAll(".flip-slot");
    const vh = window.innerHeight || 800;
    slots.forEach((slot) => {
      const r = slot.getBoundingClientRect();
      const center = r.top + r.height / 2;
      const dist = (center - vh / 2) / (vh * 0.65);
      const absD = Math.max(0, Math.abs(dist) - 0.35);
      const pinch = Math.max(0.88, 1 - absD * 0.14);
      const skew = Math.max(-4, Math.min(4, dist * 2.5));
      slot.style.transform = `perspective(950px) scaleX(${pinch.toFixed(3)}) skewX(${skew.toFixed(2)}deg)`;
    });
  }

  /* ---------------- Effect #9: 3D Cylinder Carousel ---------------- */
  function setupCylinderCarousel() {
    const stage = document.getElementById("cylinder-stage");
    const ring = document.getElementById("cylinder-ring");
    const photos = cfg.gallery || [];
    const total = photos.length || 1;
    const stepDeg = 360 / total;
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lb-img");

    function getRadius() {
      return window.innerWidth < 600 ? 225 : 310;
    }

    const slides = [];
    photos.forEach((photo, idx) => {
      const slide = el("div", "cyl-slide");
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || "";
      slide.appendChild(img);
      slide.appendChild(el("span", "cyl-caption", photo.caption || ""));
      slide.addEventListener("click", () => {
        if (wasDragged) return;
        lbImg.src = photo.fullSrc || photo.src;
        lbImg.alt = photo.caption || "";
        lightbox.classList.add("open");
      });
      ring.appendChild(slide);
      slides.push({ el: slide, idx });
    });

    function layoutSlides() {
      const rad = getRadius();
      slides.forEach((s) => {
        s.el.style.transform = `rotateY(${s.idx * stepDeg}deg) translateZ(${rad}px)`;
      });
    }
    layoutSlides();
    window.addEventListener("resize", layoutSlides, { passive: true });

    let angle = 0;
    let vel = 0;
    let autoOrbit = true;
    let dragging = false;
    let startX = 0;
    let wasDragged = false;

    function animate() {
      if (!dragging) {
        angle += vel;
        vel *= 0.93;
        if (autoOrbit && Math.abs(vel) < 0.05) angle += 0.14;
      }
      ring.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      requestAnimationFrame(animate);
    }

    stage.addEventListener("pointerdown", (e) => {
      dragging = true;
      wasDragged = false;
      startX = e.clientX;
      vel = 0;
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) wasDragged = true;
      angle += dx * 0.35;
      vel = dx * 0.28;
      startX = e.clientX;
    });

    window.addEventListener("pointerup", () => {
      dragging = false;
    });

    document.getElementById("cyl-prev").addEventListener("click", () => {
      angle += stepDeg;
    });
    document.getElementById("cyl-next").addEventListener("click", () => {
      angle -= stepDeg;
    });

    const autoBtn = document.getElementById("cyl-auto");
    autoBtn.addEventListener("click", () => {
      autoOrbit = !autoOrbit;
      autoBtn.textContent = autoOrbit ? "Pause Orbit" : "Resume Orbit";
      autoBtn.setAttribute("aria-pressed", String(autoOrbit));
    });

    document.getElementById("lb-close").addEventListener("click", () => lightbox.classList.remove("open"));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.classList.remove("open");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") lightbox.classList.remove("open");
    });

    requestAnimationFrame(animate);
  }

  /* ---------------- Effect #10 (Agentic Concierge) & Effect #7 (Hyperspace Tunnel) ---------------- */
  function setupAgenticRsvpAndConcierge() {
    const cc = document.getElementById("cc");
    PINNED_COUNTRIES.forEach(([name, code]) => {
      const opt = el("option", "", `${name} (${code})`);
      opt.value = code;
      if (name === "India") opt.selected = true;
      cc.appendChild(opt);
    });
    const sep = el("option", "", "──────────");
    sep.disabled = true;
    cc.appendChild(sep);
    ALL_COUNTRIES.forEach(([name, code]) => {
      const opt = el("option", "", `${name} (${code})`);
      opt.value = code;
      cc.appendChild(opt);
    });

    const guestsSel = document.getElementById("rsvp-guests");
    for (let i = 1; i <= 10; i++) {
      const opt = el("option", "", i === 1 ? "1 guest" : `${i} guests`);
      opt.value = String(i);
      guestsSel.appendChild(opt);
    }

    const eventsRoot = document.getElementById("rsvp-events");
    (cfg.events || []).forEach((ev) => {
      const chip = el("button", "event-chip active", ev.title);
      chip.type = "button";
      chip.dataset.id = ev.id;
      chip.setAttribute("aria-pressed", "true");
      chip.addEventListener("click", () => {
        const next = !chip.classList.contains("active");
        chip.classList.toggle("active", next);
        chip.setAttribute("aria-pressed", String(next));
        updateAgenticBrief();
      });
      eventsRoot.appendChild(chip);
    });

    const attendBtns = document.querySelectorAll(".seg-btn");
    const attendInput = document.getElementById("rsvp-attending");
    const yesOnly = document.getElementById("yes-only");

    attendBtns.forEach((b) => {
      b.addEventListener("click", () => {
        attendInput.value = b.dataset.attend;
        attendBtns.forEach((btn) => {
          btn.classList.toggle("active", btn === b);
          btn.setAttribute("aria-pressed", String(btn === b));
        });
        yesOnly.classList.toggle("hidden", b.dataset.attend !== "yes");
        updateAgenticBrief();
      });
    });

    const nameInput = document.getElementById("rsvp-name");
    const arrivalSel = document.getElementById("rsvp-arrival-mode");
    const songInput = document.getElementById("rsvp-song");

    function updateAgenticBrief() {
      const name = nameInput.value.trim() || "Guest";
      const attending = attendInput.value === "yes";
      const party = guestsSel.value || "1";
      const modeKey = arrivalSel.value || "air";
      const mode = (cfg.arrivalModes && cfg.arrivalModes[modeKey]) || {};
      const selectedIds = Array.from(eventsRoot.querySelectorAll(".event-chip.active")).map((c) => c.dataset.id);
      const selectedEvents = (cfg.events || []).filter((e) => selectedIds.includes(e.id));

      document.getElementById("brief-greeting").textContent = attending
        ? `${name}'s Udaipur Brief`
        : `Warm Wishes from ${name}`;

      const routeBox = document.getElementById("brief-route");
      routeBox.innerHTML = "";
      if (attending) {
        routeBox.appendChild(el("h4", "", "TAILORED ARRIVAL & TRANSFER"));
        routeBox.appendChild(el("p", "", `${mode.routeTitle || ""} — ${mode.routeDetail || ""}`));
        if (mode.mapUrl) {
          const a = el("a", "", "Open arrival route in Maps →");
          a.href = mode.mapUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          routeBox.appendChild(a);
        }
      } else {
        routeBox.appendChild(el("h4", "", "CELEBRATION STATUS"));
        routeBox.appendChild(el("p", "", "We'll send a livestream link for the Lakeside Phere so you can bless us from afar."));
      }

      const packBox = document.getElementById("brief-packing");
      packBox.innerHTML = "";
      packBox.appendChild(el("h4", "", attending ? "CURATED PACKING CHECKLIST" : "WEEKEND HIGHLIGHTS"));
      if (attending && selectedEvents.length > 0) {
        const ul = document.createElement("ul");
        selectedEvents.forEach((ev) => {
          ul.appendChild(el("li", "", `${ev.title}: ${ev.packingTip}`));
        });
        packBox.appendChild(ul);
      } else if (attending) {
        packBox.appendChild(el("p", "", "Select at least one celebration on the left to build your packing list."));
      } else {
        packBox.appendChild(el("p", "", "Our digital photo album will unlock right after November 23, 2027."));
      }

      const passBox = document.getElementById("brief-pass");
      passBox.innerHTML = "";
      passBox.appendChild(el("h4", "", "LIVE PASS PREVIEW"));
      const songNote = songInput.value.trim() ? ` · DJ Queue: "${songInput.value.trim()}"` : "";
      passBox.appendChild(
        el(
          "p",
          "",
          attending
            ? `Pass for ${party} ${Number(party) === 1 ? "guest" : "guests"} · ${selectedEvents.length} events selected${songNote}`
            : "Virtual Blessing Card ready to send."
        )
      );
    }

    [nameInput, guestsSel, arrivalSel, songInput].forEach((node) => {
      node.addEventListener("input", updateAgenticBrief);
      node.addEventListener("change", updateAgenticBrief);
    });
    updateAgenticBrief();

    // Hyperspace tunnel warp on confirmation
    function runHyperspaceTunnel() {
      const box = document.getElementById("rsvp-done");
      const canvas = document.getElementById("hyperspace-canvas");
      syncCanvasSize(box, canvas);
      const ctx = canvas.getContext("2d");

      const stars = Array.from({ length: 130 }, () => ({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random(),
        color: Math.random() > 0.35 ? "#e6bd79" : "#ffffff",
      }));

      let speed = 0.055;
      let frames = 0;

      function frame() {
        frames++;
        const r = box.getBoundingClientRect();
        const cx = r.width / 2;
        const cy = r.height / 2;
        ctx.fillStyle = "rgba(7, 25, 26, 0.32)";
        ctx.fillRect(0, 0, r.width, r.height);

        // Decelerate smoothly after the initial warp punch
        if (frames > 60) speed = Math.max(0.004, speed * 0.96);

        stars.forEach((s) => {
          const prevZ = s.z;
          s.z -= speed;
          if (s.z <= 0.02) {
            s.z = 1;
            s.x = (Math.random() - 0.5) * 2;
            s.y = (Math.random() - 0.5) * 2;
            return;
          }
          const px = cx + (s.x / prevZ) * cx * 0.9;
          const py = cy + (s.y / prevZ) * cy * 0.9;
          const sx = cx + (s.x / s.z) * cx * 0.9;
          const sy = cy + (s.y / s.z) * cy * 0.9;

          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(0.8, (1 - s.z) * 2.4);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        });

        if (box.classList.contains("show")) requestAnimationFrame(frame);
      }

      requestAnimationFrame(frame);
    }

    const form = document.getElementById("rsvp-form");
    const msgEl = document.getElementById("rsvp-msg");
    const doneEl = document.getElementById("rsvp-done");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      msgEl.textContent = "";
      const name = nameInput.value.trim();
      const phone = document.getElementById("rsvp-phone").value.trim();
      if (!name) {
        msgEl.textContent = "Please add your name.";
        nameInput.focus();
        return;
      }
      if (!phone || phone.replace(/\D/g, "").length < 6) {
        msgEl.textContent = "Please add a valid phone number.";
        document.getElementById("rsvp-phone").focus();
        return;
      }

      const attending = attendInput.value === "yes";
      const party = guestsSel.value;
      const evCount = eventsRoot.querySelectorAll(".event-chip.active").length;

      form.style.display = "none";
      doneEl.classList.add("show");
      document.getElementById("done-title").textContent = attending ? `Welcome aboard, ${name}!` : `Thank you, ${name}`;
      document.getElementById("done-summary").textContent = attending
        ? `Your Palace Pass for ${party} ${Number(party) === 1 ? "guest" : "guests"} (${evCount} celebrations) is locked in.`
        : "Your warm wishes have been saved for Kabir & Meera.";

      runHyperspaceTunnel();
    });

    document.getElementById("rsvp-reset").addEventListener("click", () => {
      doneEl.classList.remove("show");
      form.style.display = "block";
    });
  }

  /* ---------------- Scroll Coordinator & Ambient Sound ---------------- */
  function setupScrollCoordinator() {
    const progressEl = document.getElementById("dock-progress");
    const links = Array.from(document.querySelectorAll("#dock-links a"));
    const sections = links.map((a) => document.getElementById(a.dataset.section)).filter(Boolean);

    function onScroll() {
      const top = window.scrollY || document.documentElement.scrollTop;
      const maxH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxH > 0 ? Math.min(100, Math.max(0, (top / maxH) * 100)) : 0;
      progressEl.style.width = `${pct.toFixed(1)}%`;

      const marker = top + window.innerHeight * 0.35;
      let activeId = sections[0] ? sections[0].id : "";
      sections.forEach((sec) => {
        if (sec.offsetTop <= marker) activeId = sec.id;
      });
      links.forEach((a) => a.classList.toggle("active", a.dataset.section === activeId));

      updateFlythroughDepth();
      updateGenieScroll();
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }

  function setupSoundToggle() {
    const btn = document.getElementById("sound");
    const icon = document.getElementById("sound-icon");
    let playing = false;
    let audioCtx = null;
    let timer = null;
    const notes = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
    let idx = 0;

    function updateIcon() {
      btn.classList.toggle("active", playing);
      btn.classList.toggle("waiting", !playing);
      btn.setAttribute("aria-pressed", String(playing));
      icon.innerHTML = playing
        ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>'
        : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="22" y1="9" x2="16" y2="15"></line><line x1="16" y1="9" x2="22" y2="15"></line>';
    }

    function chime() {
      if (!audioCtx || audioCtx.state !== "running") return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[(idx++ * 2) % notes.length], now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.04, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 2.3);
    }

    btn.addEventListener("click", async () => {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!playing) {
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === "suspended") await audioCtx.resume();
        playing = true;
        chime();
        timer = setInterval(chime, 1900);
      } else {
        playing = false;
        clearInterval(timer);
        if (audioCtx && audioCtx.state === "running") await audioCtx.suspend();
      }
      updateIcon();
    });
  }

  /* ---------------- Boot ---------------- */
  renderHeroAndDock();
  startCountdown();
  setupHashtagCopy();
  setupClipPathScrollReveals();
  setupLiquidPortal();
  setupDisintegrationSeal();
  renderFlythroughStory();
  setupMomentumDesk();
  renderFlipWeekendCards();
  setupCylinderCarousel();
  setupAgenticRsvpAndConcierge();
  setupScrollCoordinator();
  setupSoundToggle();
})();
