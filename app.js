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
    const crest = document.getElementById("brand-crest");
    const crestImg = crest ? crest.querySelector("img") : null;
    if (crestImg && c.logoImg) {
      crestImg.src = c.logoImg;
    } else if (crest) {
      crest.textContent = c.monogram || "R & A";
    }

    document.getElementById("hero-dates").textContent = c.datesLabel || "";
    document.getElementById("hero-venue").textContent = c.venueLabel || "";
    document.getElementById("hashtag-btn").textContent = c.hashtag || "";
    document.getElementById("hero-names").innerHTML = `${c.firstPartner || "Rohit"} <span class="amp">&amp;</span><br />${c.secondPartner || "Akshita"}`;

    const dayImg = document.getElementById("portal-day");
    const nightImg = document.getElementById("portal-night");
    if (dayImg && c.dayLayerImg) dayImg.src = c.dayLayerImg;
    if (nightImg && c.nightLayerImg) nightImg.src = c.nightLayerImg;

    const dockRoot = document.getElementById("dock-links");
    (cfg.dockNav || []).forEach((item, idx) => {
      const a = el("a", idx === 0 ? "active" : "", item.label);
      a.href = "#" + item.id;
      a.dataset.section = item.id;
      dockRoot.appendChild(a);
    });
  }

  function startCountdown() {
    const target = new Date((cfg.couple && cfg.couple.countdownTargetIso) || "2027-02-19T13:00:00+05:30").getTime();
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
    const targets = Array.from(document.querySelectorAll(".clip-reveal-scroll"));
    function revealVisible() {
      const cutoff = (window.innerHeight || 800) * 0.96;
      targets.forEach((t) => {
        if (t.classList.contains("revealed")) return;
        const r = t.getBoundingClientRect();
        if (r.top <= cutoff) {
          t.classList.add("revealed");
        }
      });
    }
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("revealed");
              io.unobserve(en.target);
            }
          });
        },
        { threshold: 0 }
      );
      targets.forEach((t) => io.observe(t));
    } else {
      targets.forEach((t) => t.classList.add("revealed"));
    }
    revealVisible();
    window.addEventListener("scroll", revealVisible, { passive: true });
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
          ctx.strokeStyle = "rgba(217, 184, 120, 0.72)";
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

  /* ---------------- Effect #4: Crisp R.A Monogram Seal + Particle Disintegration ---------------- */
  function setupDisintegrationSeal() {
    const canvas = document.getElementById("seal-canvas");
    const ctx = canvas.getContext("2d");
    const c = cfg.couple || {};
    const particles = [];
    let cssW = 340;
    let cssH = 104;
    let activeDisintegration = false;

    const logoImg = new Image();
    let logoLoaded = false;
    if (c.logoImg) {
      logoImg.onload = () => {
        logoLoaded = true;
        buildParticles();
      };
      logoImg.src = c.logoImg;
    }

    function drawCrispCrest(targetCtx, width, height, allowImg) {
      const cx = 54;
      const cy = height / 2;

      targetCtx.strokeStyle = "#9a6b16";
      targetCtx.lineWidth = 1.8;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, 32, 0, Math.PI * 2);
      targetCtx.stroke();

      targetCtx.strokeStyle = "rgba(154, 107, 22, 0.45)";
      targetCtx.lineWidth = 1;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, 37, 0, Math.PI * 2);
      targetCtx.stroke();

      targetCtx.fillStyle = "#fffaf2";
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, 28, 0, Math.PI * 2);
      targetCtx.fill();

      if (allowImg && logoLoaded) {
        const size = 40;
        targetCtx.drawImage(logoImg, cx - size / 2, cy - size / 2, size, size);
      } else {
        targetCtx.fillStyle = "#8f6100";
        targetCtx.font = '600 17px "Cormorant Garamond", Georgia, serif';
        targetCtx.textAlign = "center";
        targetCtx.textBaseline = "middle";
        targetCtx.fillText("R · A", cx, cy + 1);
      }

      targetCtx.textAlign = "left";
      targetCtx.textBaseline = "middle";
      targetCtx.fillStyle = "#8f6100";
      targetCtx.font = '600 20px "Cormorant Garamond", Georgia, serif';
      targetCtx.fillText(c.sealDateLabel || "19 – 20 · 02 · 2027", 108, cy - 10);

      targetCtx.fillStyle = "#64564d";
      targetCtx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
      targetCtx.fillText(c.sealVenueLabel || "JAIPUR · RAJASTHAN", 108, cy + 14);
    }

    function samplePixels(useImg) {
      const off = document.createElement("canvas");
      off.width = cssW;
      off.height = cssH;
      const octx = off.getContext("2d");
      drawCrispCrest(octx, cssW, cssH, useImg);
      return octx.getImageData(0, 0, cssW, cssH).data;
    }

    function buildParticles() {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(240, Math.floor(rect.width));
      cssH = Math.max(92, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let img;
      try {
        img = samplePixels(true);
      } catch (_) {
        // Fallback when opened directly via file:// where image pixels cannot be read back
        img = samplePixels(false);
      }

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
      if (!particles.length) return;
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
        drawCrispCrest(ctx, cssW, cssH, true);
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

  /* ---------------- Effect #5 (Genie Scroll) & Effect #6 (3D Flip Cards) + FX ---------------- */
  const INFO_ICONS = {
    calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><circle cx="8" cy="14" r="0.8" fill="currentColor"/><circle cx="12" cy="14" r="0.8" fill="currentColor"/><circle cx="16" cy="14" r="0.8" fill="currentColor"/><circle cx="8" cy="17.5" r="0.8" fill="currentColor"/><circle cx="12" cy="17.5" r="0.8" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.6-6-10.5a6 6 0 1 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/><ellipse cx="12" cy="21" rx="5" ry="1.2"/></svg>',
  };

  function createInfoColumn(iconSvg, primary, secondary) {
    const col = el("div", "ev-info-col");
    const iconWrap = el("span", "ev-info-icon");
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.innerHTML = iconSvg;
    col.appendChild(iconWrap);
    col.appendChild(el("span", "ev-info-primary", primary || ""));
    if (secondary) col.appendChild(el("span", "ev-info-secondary", secondary));
    return col;
  }

  function createEventInfoStrip(ev) {
    const strip = el("div", "ev-info-strip");
    strip.appendChild(createInfoColumn(INFO_ICONS.calendar, ev.dayName || "", ev.dateLabel || ""));
    strip.appendChild(el("div", "ev-info-sep"));
    strip.appendChild(createInfoColumn(INFO_ICONS.clock, ev.timeLabel || "", ev.timeSub || "ONWARDS"));
    strip.appendChild(el("div", "ev-info-sep"));
    strip.appendChild(createInfoColumn(INFO_ICONS.pin, ev.venueName || ev.venue || "", ev.venueSub || ""));
    return strip;
  }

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

  function setupFloatingPetalsFx(face, canvas, palette) {
    const ctx = canvas.getContext("2d");
    const colors = palette || ["#8fb399", "#e2a9a3", "#f3c7d0", "#e5cbb0"];
    const petals = Array.from({ length: 22 }, (_, i) => ({
      rx: Math.random(),
      ry: Math.random(),
      vx: (Math.random() - 0.5) * 0.35,
      vy: 0.35 + Math.random() * 0.5,
      size: 4.5 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      color: colors[i % colors.length],
    }));
    const bursts = [];
    let ptr = null;
    let visible = false;
    let rafId = null;

    function spawnBurst(x, y, hex) {
      for (let i = 0; i < 18; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const spd = 1.6 + Math.random() * 3.8;
        bursts.push({
          px: x,
          py: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 0.5,
          size: 4 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          color: hex || colors[i % colors.length],
          alpha: 1,
        });
      }
      if (!rafId) rafId = requestAnimationFrame(loop);
    }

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

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.px += b.vx;
        b.py += b.vy;
        b.vy += 0.09;
        b.rot += 0.08;
        b.alpha -= 0.018;
        if (b.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = b.alpha;
        ctx.translate(b.px, b.py);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.size, b.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (visible || bursts.length > 0) rafId = requestAnimationFrame(loop);
      else rafId = null;
    }

    face.querySelectorAll(".swatch-chip").forEach((chip) => {
      const trigger = (e) => {
        if (e && e.type === "click") e.stopPropagation();
        const fr = face.getBoundingClientRect();
        const cr = chip.getBoundingClientRect();
        spawnBurst(cr.left - fr.left + 10, cr.top - fr.top + 10, chip.dataset.hex);
      };
      chip.addEventListener("pointerenter", trigger);
      chip.addEventListener("click", trigger);
    });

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
    const palette = ["#e6bd79", "#ffd27a", "#ffffff", "#e2a9a3", "#f6d8ae"];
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

  function renderPaletteGroups(groups, showNames) {
    const wrap = el("div", "palette-groups");
    groups.forEach((grp) => {
      const row = el("div", showNames ? "palette-group detailed" : "palette-group");
      row.appendChild(el("span", "palette-label", grp.label));
      const dots = el("div", "palette-dots");
      (grp.colors || []).forEach((sw) => {
        const btn = el("button", "palette-dot-btn swatch-chip");
        btn.type = "button";
        btn.dataset.hex = sw.hex;
        btn.title = sw.name;
        btn.setAttribute("aria-label", `${grp.label}: ${sw.name}`);
        const dot = el("span", "swatch-dot");
        dot.style.background = sw.hex;
        btn.appendChild(dot);
        if (showNames) {
          btn.appendChild(el("span", "", sw.name));
        }
        dots.appendChild(btn);
      });
      row.appendChild(dots);
      wrap.appendChild(row);
    });
    return wrap;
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
      fBody.appendChild(el("h3", "ev-title", ev.title));
      fBody.appendChild(createEventInfoStrip(ev));
      fBody.appendChild(el("p", "ev-teaser", ev.teaser));

      front.appendChild(fBody);

      const fCtrl = el("div", "ev-controls");
      fCtrl.appendChild(el("span", "fx-hint", ev.moodTag || ""));
      const flipToBack = el("button", "flip-btn", "Attire ↻");
      flipToBack.type = "button";
      flipToBack.addEventListener("click", (e) => {
        e.stopPropagation();
        slot.classList.add("flipped");
        slot.style.transform = "none";
      });
      fCtrl.appendChild(flipToBack);
      front.appendChild(fCtrl);

      // BACK FACE (Dress Code & Outfit Notes)
      const back = el("div", "flip-face flip-back");
      const bBody = el("div", "face-content");
      bBody.appendChild(el("div", "ev-day", "ATTIRE & PACKING GUIDE"));
      bBody.appendChild(el("h3", "ev-title", ev.backHeadline));
      bBody.appendChild(el("p", "ev-teaser", ev.backNotes));

      if (ev.paletteGroups) {
        bBody.appendChild(renderPaletteGroups(ev.paletteGroups, true));
      } else if (ev.swatches) {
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
        updateGenieScroll();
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
      else if (ev.theme === "feast") setupFloatingPetalsFx(front, makeCanvas("over"), ["#f9cdd9", "#f4a2ba", "#ee5d86", "#e5939b", "#de0e5e"]);
      else if (ev.theme === "baraat") setupFloatingPetalsFx(front, makeCanvas("over"), ["#e2a9a3", "#d68791", "#f3c7d0", "#d4ab62"]);
      else if (ev.theme === "reception") setupReceptionFireworksFx(front, makeCanvas("over"));
      else if (ev.theme === "phere") setupFloatingPetalsFx(front, makeCanvas("over"), ["#8fb399", "#e2a9a3", "#f3c7d0", "#e5cbb0"]);
    });
  }

  function updateGenieScroll() {
    const slots = document.querySelectorAll(".flip-slot");
    const vh = window.innerHeight || 800;
    slots.forEach((slot) => {
      if (slot.classList.contains("flipped")) {
        slot.style.transform = "none";
        return;
      }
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
      const mobile = window.innerWidth < 600;
      if (total >= 7) return mobile ? 335 : 485;
      return mobile ? 275 : 400;
    }

    const slides = [];
    photos.forEach((photo, idx) => {
      const slide = el("div", "cyl-slide");
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || "";
      const markLandscape = () => {
        if (img.naturalWidth > img.naturalHeight) {
          slide.classList.add("is-landscape");
        }
      };
      if (img.complete && img.naturalWidth) markLandscape();
      else img.addEventListener("load", markLandscape);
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
        ? `${name}'s Jaipur Brief`
        : `Warm Wishes from ${name}`;

      const routeBox = document.getElementById("brief-route");
      routeBox.innerHTML = "";
      const venueMapUrl = mode.venueMapUrl || mode.mapUrl || (cfg.couple && cfg.couple.venueMapUrl) || "";
      const venueMapLabel = mode.venueMapLabel || "The Palace By Park Jewels on Maps →";
      if (attending) {
        routeBox.appendChild(el("h4", "", "TAILORED ARRIVAL & TRANSFER"));
        routeBox.appendChild(el("p", "", `${mode.routeTitle || ""} — ${mode.routeDetail || ""}`));
        if (mode.originMapUrl || venueMapUrl) {
          const linksRow = el("div", "brief-links");
          if (mode.originMapUrl) {
            const originLink = el("a", "", mode.originMapLabel || "Arrival point on Maps →");
            originLink.href = mode.originMapUrl;
            originLink.target = "_blank";
            originLink.rel = "noopener noreferrer";
            linksRow.appendChild(originLink);
          }
          if (venueMapUrl) {
            const venueLink = el("a", "", venueMapLabel);
            venueLink.href = venueMapUrl;
            venueLink.target = "_blank";
            venueLink.rel = "noopener noreferrer";
            linksRow.appendChild(venueLink);
          }
          routeBox.appendChild(linksRow);
        }
      } else {
        routeBox.appendChild(el("h4", "", "CELEBRATION STATUS"));
        routeBox.appendChild(el("p", "", "We'll keep you in our thoughts during the Jaipur celebrations and share highlights soon."));
        if (venueMapUrl) {
          const a = el("a", "", venueMapLabel);
          a.href = venueMapUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          routeBox.appendChild(a);
        }
      }

      const packBox = document.getElementById("brief-packing");
      packBox.innerHTML = "";
      packBox.appendChild(el("h4", "", attending ? "CURATED PACKING CHECKLIST" : "WEEKEND HIGHLIGHTS"));
      if (attending && selectedEvents.length > 0) {
        const ul = document.createElement("ul");
        const hasReception = selectedIds.includes("reception");
        const hasPheras = selectedIds.includes("pheras");
        selectedEvents.forEach((ev) => {
          if (ev.id === "reception" && hasPheras) {
            ul.appendChild(el("li", "", `Reception & Pheras: ${ev.packingTip}`));
          } else if (ev.id === "pheras" && hasReception) {
            return;
          } else {
            const shortTitle = ev.id === "sajjangoth" ? "Sajjan Goth" : ev.title;
            ul.appendChild(el("li", "", `${shortTitle}: ${ev.packingTip}`));
          }
        });
        packBox.appendChild(ul);
      } else if (attending) {
        packBox.appendChild(el("p", "", "Select at least one celebration on the left to build your packing list."));
      } else {
        packBox.appendChild(el("p", "", `Our digital photo album will unlock right after ${cfg.albumUnlockDate || "March 15, 2027"}.`));
      }

      const specialBox = document.getElementById("brief-special");
      if (specialBox) {
        specialBox.innerHTML = "";
        const sp = cfg.specialArrangements || {};
        specialBox.appendChild(el("h4", "", sp.title || "SPECIAL ARRANGEMENTS"));
        specialBox.appendChild(el("p", "", sp.text || "Dinner will be served before sunset, in accordance with Jain traditions."));
      }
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

      const stars = Array.from({ length: 120 }, () => ({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random(),
        color: Math.random() > 0.35 ? "#b88428" : "#c66b79",
      }));

      let speed = 0.055;
      let frames = 0;

      function frame() {
        frames++;
        const r = box.getBoundingClientRect();
        const cx = r.width / 2;
        const cy = r.height / 2;
        ctx.fillStyle = "rgba(250, 243, 232, 0.34)";
        ctx.fillRect(0, 0, r.width, r.height);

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
    const submitBtn = document.getElementById("rsvp-submit");
    let currentRsvpId = "";
    const createRsvpId = () =>
      window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    form.addEventListener("submit", async (e) => {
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

      if (!currentRsvpId) {
        currentRsvpId = createRsvpId();
      }
      const isUpdate = submitBtn.dataset.editing === "true";

      const attending = attendInput.value === "yes";
      const party = guestsSel.value;
      const selectedChips = Array.from(eventsRoot.querySelectorAll(".event-chip.active"));
      const evCount = selectedChips.length;
      const selectedEventNames = selectedChips.map((chip) => chip.textContent.trim());

      const payload = {
        rsvpId: currentRsvpId,
        timestamp: new Date().toISOString(),
        name,
        countryCode: cc.value,
        phone,
        attending: attending ? "Yes" : "No",
        guests: attending ? Number(party) : 0,
        arrivalMode: attending ? arrivalSel.options[arrivalSel.selectedIndex].text : "",
        events: attending ? selectedEventNames.join(", ") : "",
        song: attending ? songInput.value.trim() : "",
      };

      try {
        localStorage.setItem("ra_wedding_rsvp", JSON.stringify(payload));
      } catch (_) {}

      const idleLabel = isUpdate ? "UPDATE MY RSVP" : "CONFIRM MY SEAT";
      if (cfg.rsvpWebhookUrl) {
        submitBtn.disabled = true;
        submitBtn.textContent = isUpdate ? "UPDATING RSVP..." : "SAVING RSVP...";
        try {
          await fetch(cfg.rsvpWebhookUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload),
          });
        } catch (err) {
          msgEl.textContent = "Could not reach the RSVP sheet right now. Please try again.";
          submitBtn.disabled = false;
          submitBtn.textContent = idleLabel;
          return;
        }
        submitBtn.disabled = false;
        submitBtn.textContent = idleLabel;
      }

      form.style.display = "none";
      doneEl.classList.add("show");
      document.getElementById("done-title").textContent = attending ? `Welcome aboard, ${name}!` : `Thank you, ${name}`;
      document.getElementById("done-summary").textContent = attending
        ? `Your Palace Pass for ${party} ${Number(party) === 1 ? "guest" : "guests"} (${evCount} celebrations) is ${isUpdate ? "updated" : "locked in"}.`
        : "Your warm wishes have been saved for Rohit & Akshita.";

      runHyperspaceTunnel();
    });

    document.getElementById("rsvp-reset").addEventListener("click", () => {
      doneEl.classList.remove("show");
      form.style.display = "block";
      submitBtn.dataset.editing = "true";
      submitBtn.textContent = "UPDATE MY RSVP";
    });
  }

  /* ---------------- Chapter IV: Best Compliments (Family Tree) ---------------- */
  function getNodeMonogram(name) {
    const parts = String(name || "")
      .split(/\s*[-–&]\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0] || ""}&${parts[1][0] || ""}`.toUpperCase();
    }
    return (parts[0] ? parts[0].slice(0, 2) : "RJ").toUpperCase();
  }

  function renderFamilyNode(node, state, parentId, isRoot) {
    const nodeId = `ftn-${state.counter++}`;
    const li = el("li", "ft-branch");
    const parts = String(node.name || "")
      .split(/\s*[-–]\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    const isCouple = parts.length >= 2;
    const displayName = isCouple ? `${parts[0]} – ${parts.slice(1).join(" ")}` : (node.name || "");

    const card = el("div", `ft-node ${isCouple ? "is-couple" : "is-single"}${isRoot ? " is-root" : ""}`);
    card.dataset.nodeId = nodeId;
    if (parentId) card.dataset.parentId = parentId;
    card.tabIndex = 0;

    const frame = el("div", "ft-frame");
    if (node.img) {
      const img = document.createElement("img");
      img.src = node.img;
      img.alt = displayName;
      frame.appendChild(img);
    } else {
      const mono = el("div", "ft-monogram-box");
      mono.appendChild(el("span", "ft-monogram", getNodeMonogram(node.name)));
      frame.appendChild(mono);
    }
    card.appendChild(frame);
    card.appendChild(el("div", "ft-name-pill", displayName));

    if (node.img) {
      card.addEventListener("click", (e) => {
        if (state.wasDragged && state.wasDragged()) return;
        e.stopPropagation();
        const lightbox = document.getElementById("lightbox");
        const lbImg = document.getElementById("lb-img");
        if (lightbox && lbImg) {
          lbImg.src = node.img;
          lbImg.alt = displayName;
          lightbox.classList.add("open");
        }
      });
    }

    li.appendChild(card);

    if (Array.isArray(node.children) && node.children.length > 0) {
      const ul = el("ul", "ft-children");
      node.children.forEach((child) => {
        ul.appendChild(renderFamilyNode(child, state, nodeId, false));
      });
      li.appendChild(ul);
    }
    return li;
  }

  function drawTreeConnectors(panel) {
    const canvas = panel.querySelector(".ft-tree-canvas");
    const svg = panel.querySelector(".ft-svg-lines");
    if (!canvas || !svg) return;

    const cRect = canvas.getBoundingClientRect();
    if (cRect.width < 10 || cRect.height < 10) return;

    svg.setAttribute("viewBox", `0 0 ${cRect.width} ${cRect.height}`);
    svg.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg";

    const nodes = Array.from(canvas.querySelectorAll(".ft-node"));
    const byId = {};
    nodes.forEach((n) => {
      const nr = n.getBoundingClientRect();
      const frame = n.querySelector(".ft-frame");
      const fr = frame ? frame.getBoundingClientRect() : nr;
      byId[n.dataset.nodeId] = {
        el: n,
        cx: fr.left - cRect.left + fr.width / 2,
        top: fr.top - cRect.top - 4,
        bottom: nr.bottom - cRect.top,
      };
    });

    const addDiamond = (cx, cy, pid, cid) => {
      const rect = document.createElementNS(ns, "rect");
      rect.setAttribute("class", "ft-branch-bud");
      rect.dataset.parent = pid;
      rect.dataset.child = cid;
      rect.setAttribute("x", (cx - 3.2).toFixed(1));
      rect.setAttribute("y", (cy - 3.2).toFixed(1));
      rect.setAttribute("width", "6.4");
      rect.setAttribute("height", "6.4");
      rect.setAttribute("transform", `rotate(45 ${cx.toFixed(1)} ${cy.toFixed(1)})`);
      svg.appendChild(rect);
    };

    // Architectural gold branch lines matching Slides 13-16
    nodes.forEach((n) => {
      const pid = n.dataset.parentId;
      if (!pid || !byId[pid]) return;
      const p = byId[pid];
      const c = byId[n.dataset.nodeId];
      const x1 = p.cx;
      const y1 = p.bottom;
      const x2 = c.cx;
      const y2 = c.top;
      const midY = y1 + (y2 - y1) * 0.5;

      const path = document.createElementNS(ns, "path");
      path.setAttribute("class", "ft-branch-path");
      path.dataset.parent = pid;
      path.dataset.child = n.dataset.nodeId;
      path.setAttribute(
        "d",
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x1.toFixed(1)} ${midY.toFixed(1)} L ${x2.toFixed(1)} ${midY.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`
      );
      svg.appendChild(path);

      addDiamond(x1, y1, pid, n.dataset.nodeId);
    });
  }

  function setupTreeLineageHighlight(panel) {
    const clearHighlight = () => {
      panel.querySelectorAll(".ft-node.is-active-node").forEach((n) => n.classList.remove("is-active-node"));
      panel.querySelectorAll(".is-lit").forEach((el) => el.classList.remove("is-lit"));
    };

    const highlightNode = (nodeEl) => {
      clearHighlight();
      const targetId = nodeEl.dataset.nodeId;
      const related = new Set([targetId]);

      // Walk ancestors
      let cur = nodeEl;
      while (cur && cur.dataset.parentId) {
        related.add(cur.dataset.parentId);
        cur = panel.querySelector(`.ft-node[data-node-id="${cur.dataset.parentId}"]`);
      }
      // Walk descendants
      const queue = [targetId];
      while (queue.length) {
        const pid = queue.shift();
        panel.querySelectorAll(`.ft-node[data-parent-id="${pid}"]`).forEach((ch) => {
          related.add(ch.dataset.nodeId);
          queue.push(ch.dataset.nodeId);
        });
      }

      related.forEach((id) => {
        const n = panel.querySelector(`.ft-node[data-node-id="${id}"]`);
        if (n) n.classList.add("is-active-node");
      });

      panel.querySelectorAll(".ft-branch-path[data-parent], .ft-branch-bud[data-parent]").forEach((el) => {
        if (related.has(el.dataset.parent) && related.has(el.dataset.child)) {
          el.classList.add("is-lit");
        }
      });
    };

    panel.querySelectorAll(".ft-node").forEach((n) => {
      n.addEventListener("pointerenter", () => highlightNode(n));
      n.addEventListener("focus", () => highlightNode(n));
      n.addEventListener("pointerleave", clearHighlight);
      n.addEventListener("blur", clearHighlight);
    });
  }

  function renderBestCompliments() {
    const root = document.getElementById("compliments-wrap");
    if (!root) return;
    const trees = cfg.familyTrees || [];
    if (!trees.length) return;

    const tabs = el("div", "ft-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Family branches");

    const deck = el("div", "ft-deck");
    const viewport = el("div", "ft-viewport");
    const track = el("div", "ft-track");
    const controls = el("div", "ft-deck-controls");
    const prevBtn = el("button", "ft-nav-btn", "← Prev Family");
    prevBtn.type = "button";
    const nextBtn = el("button", "ft-nav-btn", "Next Family →");
    nextBtn.type = "button";
    const dotsWrap = el("div", "ft-dots");

    const panels = [];
    const tabBtns = [];
    const dotBtns = [];
    let wasDragged = false;
    const nodeCtx = { counter: 1, wasDragged: () => wasDragged };
    let activeIdx = 0;

    function syncHeight() {
      const activePanel = panels[activeIdx];
      if (activePanel) {
        viewport.style.height = `${Math.ceil(activePanel.getBoundingClientRect().height)}px`;
      }
    }

    function goToSlide(nextIdx) {
      activeIdx = ((nextIdx % trees.length) + trees.length) % trees.length;
      viewport.scrollLeft = 0;
      track.style.transform = `translate3d(-${activeIdx * 100}%, 0, 0)`;

      tabBtns.forEach((b, i) => {
        const match = i === activeIdx;
        b.classList.toggle("active", match);
        b.setAttribute("aria-selected", String(match));
      });
      dotBtns.forEach((d, i) => {
        d.classList.toggle("active", i === activeIdx);
        d.setAttribute("aria-pressed", String(i === activeIdx));
      });

      drawTreeConnectors(panels[activeIdx]);
      syncHeight();
      requestAnimationFrame(() => {
        drawTreeConnectors(panels[activeIdx]);
        syncHeight();
      });
    }

    trees.forEach((tree, idx) => {
      const btn = el("button", idx === 0 ? "ft-tab active" : "ft-tab", tree.label);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === 0));
      btn.addEventListener("click", () => goToSlide(idx));
      tabs.appendChild(btn);
      tabBtns.push(btn);

      const dot = el("button", idx === 0 ? "ft-dot active" : "ft-dot");
      dot.type = "button";
      dot.setAttribute("aria-label", `Show ${tree.label} family tree`);
      dot.setAttribute("aria-pressed", String(idx === 0));
      dot.addEventListener("click", () => goToSlide(idx));
      dotsWrap.appendChild(dot);
      dotBtns.push(dot);

      const panel = el("article", "ft-panel");
      panel.dataset.tree = tree.id;

      const head = el("div", "ft-panel-head");
      const crest = el("div", "ft-panel-crest");
      crest.setAttribute("aria-hidden", "true");
      crest.innerHTML = '<svg viewBox="0 0 28 18"><path d="M14 2 L17 9 L24 5 L20 14 L8 14 L4 5 L11 9 Z" fill="#7d1f35"/><path d="M14 2 L17 9 L14 14 L11 9 Z" fill="#b88428"/><line x1="6" y1="16.5" x2="22" y2="16.5" stroke="#a97d2c" stroke-width="1.2"/></svg>';
      head.appendChild(crest);

      const titleRow = el("div", "ft-panel-title-row");
      titleRow.appendChild(el("span", "ft-title-line"));
      titleRow.appendChild(el("h3", "ft-panel-title", "Our Family"));
      titleRow.appendChild(el("span", "ft-title-line"));
      head.appendChild(titleRow);

      head.appendChild(el("span", "ft-panel-kicker", `${tree.label.toUpperCase()} · ${idx + 1} OF ${trees.length}`));
      panel.appendChild(head);

      const canvas = el("div", "ft-tree-canvas");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "ft-svg-lines");
      svg.setAttribute("aria-hidden", "true");
      canvas.appendChild(svg);

      const treeBox = el("div", "ft-tree");
      const rootCount = (tree.roots || []).length;
      const leafCount = (tree.roots || []).reduce((acc, r) => {
        const count = (n) => (n.children && n.children.length ? n.children.reduce((s, c) => s + count(c), 0) : 1);
        return acc + count(r);
      }, 0);
      const rootsUl = el("ul", `ft-roots ft-roots-${rootCount}${leafCount <= 5 ? " ft-compact" : ""}`);
      (tree.roots || []).forEach((r) => {
        rootsUl.appendChild(renderFamilyNode(r, nodeCtx, null, true));
      });
      treeBox.appendChild(rootsUl);
      canvas.appendChild(treeBox);
      panel.appendChild(canvas);

      setupTreeLineageHighlight(panel);
      track.appendChild(panel);
      panels.push(panel);
    });

    prevBtn.addEventListener("click", () => goToSlide(activeIdx - 1));
    nextBtn.addEventListener("click", () => goToSlide(activeIdx + 1));

    // Touch & pointer left/right swipe on deck viewport
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let axis = null;

    viewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a")) return;
      dragging = true;
      wasDragged = false;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      axis = null;
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const curDx = e.clientX - startX;
      const curDy = e.clientY - startY;
      if (!axis) {
        if (Math.abs(curDx) < 8 && Math.abs(curDy) < 8) return;
        if (Math.abs(curDy) > Math.abs(curDx)) {
          dragging = false;
          return;
        }
        axis = "x";
        wasDragged = true;
        viewport.classList.add("is-dragging");
      }
      dx = curDx;
      const w = viewport.clientWidth || 1;
      const pctOffset = (dx / w) * 100;
      track.style.transform = `translate3d(calc(-${activeIdx * 100}% + ${pctOffset.toFixed(2)}%), 0, 0)`;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove("is-dragging");
      if (axis === "x") {
        if (dx < -45) goToSlide(activeIdx + 1);
        else if (dx > 45) goToSlide(activeIdx - 1);
        else goToSlide(activeIdx);
      }
      axis = null;
      dx = 0;
    };

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    viewport.tabIndex = 0;
    viewport.setAttribute("aria-label", "Swipeable family tree carousel");
    viewport.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") goToSlide(activeIdx - 1);
      else if (e.key === "ArrowRight") goToSlide(activeIdx + 1);
    });

    viewport.appendChild(track);
    deck.appendChild(viewport);

    controls.appendChild(prevBtn);
    controls.appendChild(dotsWrap);
    controls.appendChild(nextBtn);

    root.appendChild(tabs);
    root.appendChild(deck);
    root.appendChild(controls);
    root.appendChild(el("p", "ft-swipe-hint", "Swipe left or right, or use arrows to explore each family branch"));

    const redrawAll = () => {
      panels.forEach(drawTreeConnectors);
      syncHeight();
    };
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          const panel = entry.target;
          drawTreeConnectors(panel);
          if (panels[activeIdx] === panel) syncHeight();
        });
      });
      panels.forEach((p) => ro.observe(p));
    }
    panels.forEach((p) => {
      p.querySelectorAll("img").forEach((img) => {
        if (!img.complete) {
          img.addEventListener("load", () => {
            drawTreeConnectors(p);
            if (panels[activeIdx] === p) syncHeight();
          }, { once: true });
        }
      });
    });
    requestAnimationFrame(redrawAll);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(redrawAll);
    }
    window.addEventListener("resize", redrawAll, { passive: true });
  }

  /* ---------------- Scroll Coordinator & Website Audio ---------------- */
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

      updateGenieScroll();
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }

  function setupBackgroundAudio() {
    const existing = document.getElementById("bg-audio");
    const gate = document.getElementById("invite-gate");
    const gateBtn = document.getElementById("gate-enter-btn");
    const toggleBtn = document.getElementById("audio-toggle");
    const toggleLabel = document.getElementById("audio-toggle-label");

    const dismissGate = () => {
      if (!gate) return;
      gate.classList.add("is-dismissed");
      gate.setAttribute("aria-hidden", "true");
      document.body.classList.remove("gate-open");
    };

    if (gate && cfg.couple) {
      const gateDates = document.getElementById("gate-dates");
      const gateTitle = document.getElementById("gate-title");
      const gateVenue = document.getElementById("gate-venue");
      if (gateDates && cfg.couple.datesLabel) {
        gateDates.textContent = `SHUBH VIVAH · ${cfg.couple.datesLabel}`;
      }
      if (gateTitle && cfg.couple.firstPartner && cfg.couple.secondPartner) {
        gateTitle.textContent = `${cfg.couple.firstPartner} & ${cfg.couple.secondPartner}`;
      }
      if (gateVenue && cfg.couple.venueLabel) {
        gateVenue.textContent = cfg.couple.venueLabel;
      }
    }

    if (!cfg.audioSrc) {
      if (existing) existing.pause();
      if (toggleBtn) toggleBtn.style.display = "none";
      dismissGate();
      return;
    }

    const desiredSrc = encodeURI(cfg.audioSrc);
    const audio = existing || new Audio();
    if (audio.getAttribute("src") !== desiredSrc) {
      audio.src = desiredSrc;
    }
    audio.loop = true;
    audio.preload = "auto";
    audio.autoplay = cfg.audioAutoPlay !== false;
    audio.playsInline = true;
    audio.volume = 0.78;

    const updateAudioButton = () => {
      if (!toggleBtn) return;
      const isPlaying = !audio.paused && !audio.muted;
      toggleBtn.classList.toggle("is-playing", isPlaying);
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));
      if (toggleLabel) {
        toggleLabel.textContent = isPlaying ? "Music On" : "Music Off";
      }
    };

    if (toggleBtn) {
      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (audio.paused || audio.muted) {
          audio.muted = false;
          const p = audio.play();
          if (p && typeof p.then === "function") {
            p.then(updateAudioButton).catch(updateAudioButton);
          }
        } else {
          audio.pause();
        }
        updateAudioButton();
      });
    }

    audio.addEventListener("play", updateAudioButton);
    audio.addEventListener("pause", updateAudioButton);
    audio.addEventListener("volumechange", updateAudioButton);

    if (cfg.audioAutoPlay === false) {
      if (existing) {
        existing.pause();
        existing.removeAttribute("autoplay");
      }
      dismissGate();
      updateAudioButton();
      return;
    }

    if (gate && audio.paused) {
      document.body.classList.add("gate-open");
    }

    let gestureBound = false;
    const gestureEvents = ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "click", "keydown"];
    const listenerOpts = { capture: true, passive: true };

    const unbindGestures = () => {
      if (!gestureBound) return;
      gestureBound = false;
      gestureEvents.forEach((evt) => {
        document.removeEventListener(evt, onGesture, listenerOpts);
      });
    };

    const startAudioNow = () => {
      audio.muted = false;
      if (!audio.paused) {
        unbindGestures();
        dismissGate();
        updateAudioButton();
        return Promise.resolve(true);
      }
      try {
        const playResult = audio.play();
        if (playResult && typeof playResult.then === "function") {
          return playResult.then(() => {
            unbindGestures();
            dismissGate();
            updateAudioButton();
            return true;
          }).catch(() => {
            updateAudioButton();
            return false;
          });
        }
        unbindGestures();
        dismissGate();
        updateAudioButton();
        return Promise.resolve(true);
      } catch (_) {
        updateAudioButton();
        return Promise.resolve(false);
      }
    };

    const onGesture = () => {
      startAudioNow();
    };

    const bindGestures = () => {
      if (gestureBound || !audio.paused) return;
      if (gate && !gate.classList.contains("is-dismissed")) return;
      gestureBound = true;
      gestureEvents.forEach((evt) => {
        document.addEventListener(evt, onGesture, listenerOpts);
      });
    };

    if (gate) {
      const handleGateEnter = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown") e.preventDefault();
        e.stopPropagation();
        audio.muted = false;
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            unbindGestures();
            updateAudioButton();
          }).catch(() => {
            updateAudioButton();
            dismissGate();
            bindGestures();
          });
        }
        dismissGate();
        updateAudioButton();
      };
      gate.addEventListener("click", handleGateEnter);
      if (gateBtn) {
        gateBtn.addEventListener("click", handleGateEnter);
      }
      gate.addEventListener("keydown", handleGateEnter);
    }

    audio.addEventListener("play", () => {
      unbindGestures();
      dismissGate();
      updateAudioButton();
    });

    const retryIfPaused = () => {
      if (!audio.paused) {
        dismissGate();
        updateAudioButton();
        return;
      }
      startAudioNow().then((started) => {
        if (!started) bindGestures();
      });
    };

    audio.addEventListener("canplay", retryIfPaused, { once: true });
    window.addEventListener("pageshow", retryIfPaused);

    retryIfPaused();
  }

  /* ---------------- Boot ---------------- */
  renderHeroAndDock();
  startCountdown();
  setupHashtagCopy();
  setupClipPathScrollReveals();
  setupLiquidPortal();
  setupDisintegrationSeal();
  renderFlipWeekendCards();
  setupCylinderCarousel();
  setupAgenticRsvpAndConcierge();
  renderBestCompliments();
  setupScrollCoordinator();
  setupBackgroundAudio();
})();
