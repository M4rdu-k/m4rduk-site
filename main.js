/* M4RDUK — parallax engine.
   1. Pointer position → eased −1…1 values.
   2. Those values × each plane's depth → translate3d() per layer.
   3. Scroll position × each plane's speed → extra drift.
   4. Whole scene + hero copy lean with the cursor; copy drops away on scroll.
   5. Content blocks ([data-drift]) and the four cards offset against the scroll.
   6. Big type lines read the scroll for a slower, lazier parallax. */

(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const planes = Array.from(document.querySelectorAll("[data-depth]"));
  const lines = Array.from(document.querySelectorAll(".mline"));
  const cards = Array.from(document.querySelectorAll(".tilt"));
  const progressBar = document.querySelector(".progress span");
  const stage = document.querySelector(".motion-stage");
  const hero = document.querySelector(".hero");
  const driftEls = Array.from(document.querySelectorAll("[data-drift]"));
  const spiral = document.querySelector(".spiral");
  const spiralTilt = document.querySelector(".spiral-tilt");
  const spiralPath = document.querySelector(".spiral-line");
  const spiralDot = document.querySelector(".spiral-dot");
  const chamberPath = document.querySelector(".spiral-chambers");
  const root = document.documentElement;

  let spiralLen = 0;

  const state = {
    tx: 0, // target pointer x (−1…1)
    ty: 0,
    x: 0, // eased pointer x
    y: 0,
    scroll: window.scrollY,
    sm: window.scrollY, // smoothed scroll: planes trail the page, so depth reads on touch too
    vel: 0, // scroll velocity (px/frame), drives the skew on big type
    last: 0, // timestamp of the last real pointer / tilt input
    gyro: false,
    vh: window.innerHeight,
    stageTop: 0,
    stageH: 0,
    docH: 1,
  };

  let driftTargets = [];
  let cardTargets = [];

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const depthScale = () => Math.min(1, window.innerWidth / 1000);
  // phones have no hover, so scroll has to carry the depth: boost it on narrow screens
  const scrollBoost = () => (window.innerWidth < 760 ? 1.55 : 1);
  const coarse = window.matchMedia("(pointer: coarse)");

  /* ── Golden spiral: real φ maths, drawn at runtime ────── */
  function buildSpiral() {
    if (!spiral || !spiralPath) return;

    const phi = (1 + Math.sqrt(5)) / 2;
    const b = Math.log(phi) / (Math.PI / 2); // growth per quarter turn
    const turns = 3.5;
    const thetaMax = turns * Math.PI * 2;
    const steps = 460;

    // raw curve around the origin
    const raw = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * thetaMax;
      const r = Math.exp(b * t);
      raw.push([r * Math.cos(t), r * Math.sin(t)]);
    }

    // scale + centre it inside the 500 × 500 box
    const xs = raw.map((p) => p[0]);
    const ys = raw.map((p) => p[1]);
    const minX = Math.min.apply(null, xs);
    const maxX = Math.max.apply(null, xs);
    const minY = Math.min.apply(null, ys);
    const maxY = Math.max.apply(null, ys);
    const margin = 24;
    const s = (500 - margin * 2) / Math.max(maxX - minX, maxY - minY);
    const ox = 250 - s * ((minX + maxX) / 2);
    const oy = 250 - s * ((minY + maxY) / 2);
    const map = (x, y) => [x * s + ox, y * s + oy];

    // the curve sways around its own pole, not the middle of the box
    const pole = map(0, 0);
    spiral.style.setProperty("--polex", pole[0].toFixed(1) + "px");
    spiral.style.setProperty("--poley", pole[1].toFixed(1) + "px");

    let d = "";
    for (let i = 0; i < raw.length; i++) {
      const p = map(raw[i][0], raw[i][1]);
      d += (i ? "L" : "M") + p[0].toFixed(2) + " " + p[1].toFixed(2);
    }
    spiralPath.setAttribute("d", d);

    spiralLen = spiralPath.getTotalLength();
    spiral.style.setProperty("--len", spiralLen.toFixed(1));

    // the little septa that make it read as a shell
    if (chamberPath) {
      const count = 46;
      let cd = "";
      const at = (t, r) => map(r * Math.cos(t), r * Math.sin(t));
      for (let i = 0; i < count; i++) {
        const t = (i / count) * thetaMax;
        const p1 = at(t, Math.exp(b * (t - 0.55)));
        const p2 = at(t + 0.16, Math.exp(b * t));
        cd += `M${p1[0].toFixed(2)} ${p1[1].toFixed(2)}L${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
      }
      chamberPath.setAttribute("d", cd);
    }

    // park the light at the start so it sits on the curve even without motion
    if (spiralDot && spiralLen) {
      const start = spiralPath.getPointAtLength(0);
      spiralDot.setAttribute("cx", start.x.toFixed(2));
      spiralDot.setAttribute("cy", start.y.toFixed(2));
    }
  }

  /* ── Input ────────────────────────────────────────────── */
  window.addEventListener(
    "pointermove",
    (e) => {
      state.last = performance.now();
      state.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      state.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerleave",
    () => {
      state.tx = 0;
      state.ty = 0;
    },
    { passive: true }
  );

  /* Tilt: Android and desktop browsers expose the gyroscope without a prompt.
     iOS gates it behind requestPermission(); we never ask, so there is no
     surprise dialog: iOS visitors get scroll depth plus the idle drift. */
  if ("DeviceOrientationEvent" in window && typeof DeviceOrientationEvent.requestPermission !== "function") {
    window.addEventListener(
      "deviceorientation",
      (e) => {
        if (e.gamma == null || e.beta == null) return;
        state.gyro = true;
        state.last = performance.now();
        state.tx = clamp(e.gamma / 22, -1, 1);
        state.ty = clamp((e.beta - 55) / 22, -1, 1);
      },
      { passive: true }
    );
  }

  window.addEventListener("scroll", () => {
    state.scroll = window.scrollY;
  }, { passive: true });

  /* ── Measuring ────────────────────────────────────────── */
  function measure() {
    state.vh = window.innerHeight;
    state.docH = document.documentElement.scrollHeight;

    if (stage) {
      const rect = stage.getBoundingClientRect();
      state.stageTop = rect.top + window.scrollY;
      state.stageH = rect.height;
    }

    // clear the drift offsets first so measurements stay honest
    for (const el of driftEls) el.style.removeProperty("--dy");
    for (const el of cards) el.style.removeProperty("--dy");

    driftTargets = driftEls.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        el,
        top: r.top + window.scrollY,
        h: r.height,
        speed: parseFloat(el.dataset.drift || "0"),
      };
    });

    cardTargets = cards.map((el) => {
      const r = el.getBoundingClientRect();
      return { el, top: r.top + window.scrollY, h: r.height };
    });
  }

  /* ── Frame ────────────────────────────────────────────── */
  function frame(now) {
    // no input for a moment: a slow Lissajous drift keeps the scene breathing
    if (now - state.last > 2200) {
      state.tx = Math.sin(now / 3200) * 0.7;
      state.ty = Math.cos(now / 4300) * 0.5;
    }

    // smoothed scroll trails the real one; the gap is the velocity
    const target = state.scroll;
    state.sm += (target - state.sm) * 0.12;
    state.vel = clamp(target - state.sm, -80, 80);

    // ease toward the pointer so nothing snaps
    state.x += (state.tx - state.x) * 0.085;
    state.y += (state.ty - state.y) * 0.085;

    const scale = depthScale();
    const scroll = state.sm;
    const boost = scrollBoost();
    const skew = clamp(state.vel * -0.09, -7, 7);

    for (const el of planes) {
      const depth = parseFloat(el.dataset.depth || "0") * scale;
      const speed = parseFloat(el.dataset.scroll || "0") * boost;
      const tx = -state.x * depth;
      const ty = -state.y * depth * 0.82 - scroll * speed;
      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    }

    // the whole scene tilts a little further than the planes inside it
    if (hero) {
      const tilt = Math.min(scroll, state.vh) * 0.005;
      hero.style.setProperty("--scx", (-state.y * 2.4 + tilt).toFixed(2) + "deg");
      hero.style.setProperty("--scy", (state.x * 3).toFixed(2) + "deg");
      hero.style.setProperty("--mx", ((state.x * 0.5 + 0.5) * 100).toFixed(2) + "%");
      hero.style.setProperty("--my", ((state.y * 0.5 + 0.5) * 100).toFixed(2) + "%");
    }

    // the spiral leans with the cursor and carries a light along its curve
    if (spiralTilt) {
      spiralTilt.style.setProperty("--srx", (-state.y * 7).toFixed(2) + "deg");
      spiralTilt.style.setProperty("--sry", (state.x * 9).toFixed(2) + "deg");
    }

    if (spiralDot && spiralPath && spiralLen) {
      const t = (performance.now() / 1000 / 11) % 1;
      const p = spiralPath.getPointAtLength(t * spiralLen);
      spiralDot.setAttribute("cx", p.x.toFixed(2));
      spiralDot.setAttribute("cy", p.y.toFixed(2));
      spiralDot.setAttribute("r", (3.4 + Math.sin(t * Math.PI) * 1.8).toFixed(2));
    }

    // hero copy leans into the cursor, then falls back as you scroll
    root.style.setProperty("--hrx", (state.y * 5).toFixed(2) + "deg");
    root.style.setProperty("--hry", (-state.x * 5).toFixed(2) + "deg");

    const past = clamp(scroll / (state.vh || 1), 0, 1);
    root.style.setProperty("--hy", (scroll * 0.18).toFixed(1) + "px");
    root.style.setProperty("--hs", (1 - past * 0.07).toFixed(3));
    root.style.setProperty("--ho", (1 - past * 0.55).toFixed(3));

    // big type: same scroll offset, different multipliers
    if (lines.length) {
      const center = state.stageTop + state.stageH / 2;
      const dist = center - (scroll + state.vh / 2);
      for (const line of lines) {
        const speed = parseFloat(line.dataset.speed || "0");
        line.style.transform = `translate3d(0, ${(dist * speed * boost).toFixed(2)}px, 0) skewY(${skew.toFixed(2)}deg)`;
      }
    }

    // content blocks and cards drift against the scroll
    const mid = scroll + state.vh / 2;
    const driftBoost = boost > 1 ? 1.4 : 1;

    for (const d of driftTargets) {
      const dist = d.top + d.h / 2 - mid;
      d.el.style.setProperty("--dy", (dist * d.speed * driftBoost).toFixed(1) + "px");
    }

    for (let i = 0; i < cardTargets.length; i++) {
      const c = cardTargets[i];
      const dist = c.top + c.h / 2 - mid;
      const speed = (0.014 + i * 0.006) * driftBoost;
      c.el.style.setProperty("--dy", (dist * speed).toFixed(1) + "px");
    }

    if (progressBar) {
      const max = Math.max(1, state.docH - state.vh);
      progressBar.style.width = clamp(state.scroll / max, 0, 1) * 100 + "%";
    }

    requestAnimationFrame(frame);
  }

  /* ── Card tilt ────────────────────────────────────────── */
  for (const card of cards) {
    card.addEventListener(
      "pointermove",
      (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--ry", (px * 11).toFixed(2) + "deg");
        card.style.setProperty("--rx", (-py * 11).toFixed(2) + "deg");
        card.style.setProperty("--gx", ((px + 0.5) * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", ((py + 0.5) * 100).toFixed(1) + "%");
      },
      { passive: true }
    );

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--rx", "0deg");
    });
  }

  /* ── Reveal on scroll ─────────────────────────────────── */
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
  );

  document.querySelectorAll(".reveal, .card, .pop").forEach((el) => io.observe(el));

  /* ── Boot ─────────────────────────────────────────────── */
  buildSpiral();
  measure();
  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("load", measure);
  // fonts and images can shift layout after the first pass
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measure);
  }

  // the hint says mouse on desktop, tilt on touch
  const hint = document.querySelector(".eyebrow");
  if (hint && coarse.matches) {
    hint.lastChild.textContent = "Tilt · scroll";
  }

  const emblemVideo = document.querySelector(".emblem-video");

  if (reduced.matches) {
    // no motion: the poster frame stays, the loop stops
    if (emblemVideo) {
      emblemVideo.removeAttribute("autoplay");
      emblemVideo.pause();
    }
    // reveal everything, leave the planes where they are
    document.querySelectorAll(".reveal, .card, .pop").forEach((el) => el.classList.add("in"));
    if (progressBar) progressBar.style.width = "0%";
  } else {
    requestAnimationFrame((t) => { state.last = t; frame(t); });
  }
})();

/* click-to-load embeds: nothing from YouTube loads until a visitor asks for it */
for (const btn of document.querySelectorAll(".video-play")) {
  btn.addEventListener("click", () => {
    const id = btn.dataset.id;
    const title = btn.dataset.title || "Music video";
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    frame.title = title;
    frame.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    frame.setAttribute("loading", "lazy");
    btn.replaceWith(frame);
  }, { once: true });
}
