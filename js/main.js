/* =========================================================
   RANGKiNE — site interactions & motion
   ========================================================= */

/* ---- WhatsApp: set the business number here (country code + number, digits only),
        e.g. "919876543210". Every WhatsApp button on the page uses it. ---- */
const WHATSAPP_NUMBER = "";

(function () {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";

  /* ---------- WhatsApp links ---------- */
  document.querySelectorAll("[data-wa]").forEach((a) => {
    const text = encodeURIComponent(a.getAttribute("data-wa") || "Hello RANGKiNE!");
    const num = WHATSAPP_NUMBER.replace(/\D/g, "");
    a.href = num ? `https://wa.me/${num}?text=${text}` : `https://wa.me/?text=${text}`;
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Header: solid on scroll, hide on scroll down ---------- */
  const header = document.getElementById("header");
  const progress = document.getElementById("progress");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    header.classList.toggle("is-hidden", y > 500 && y > lastY && !nav.classList.contains("is-open"));
    lastY = y;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };

  /* ---------- Mobile menu ---------- */
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("menuToggle");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */
  const links = [...document.querySelectorAll(".nav__link")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["pickles", "promise", "film", "kitchen", "order"].forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* ---------- Ember particles (canvas) ---------- */
  function embers(canvas, density) {
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    let w, h, parts = [], running = false, raf;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / density);
      parts = Array.from({ length: n }, () => spawn(true));
    };
    const spawn = (anywhere) => ({
      x: Math.random() * w, y: anywhere ? Math.random() * h : h + 10,
      r: .6 + Math.random() * 2.2, vy: .25 + Math.random() * .8, vx: (Math.random() - .5) * .3,
      life: 0, max: 300 + Math.random() * 400, hue: 10 + Math.random() * 30, sway: Math.random() * Math.PI * 2,
    });
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      parts.forEach((p, i) => {
        p.life++; p.sway += .02; p.y -= p.vy; p.x += p.vx + Math.sin(p.sway) * .3;
        const t = p.life / p.max, a = Math.sin(Math.PI * Math.min(t, 1)) * .9;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `hsla(${p.hue},100%,65%,${a})`); g.addColorStop(1, `hsla(${p.hue},100%,50%,0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
        if (p.life > p.max || p.y < -20) parts[i] = spawn(false);
      });
      raf = requestAnimationFrame(tick);
    };
    resize();
    window.addEventListener("resize", resize);
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running) { running = true; tick(); }
      else if (!en.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }).observe(canvas);
  }
  embers(document.getElementById("embers"), 14000);
  embers(document.getElementById("ctaEmbers"), 18000);

  /* ---------- Film (HyperFrames render) ---------- */
  const video = document.getElementById("filmVideo");
  const filmToggle = document.getElementById("filmToggle");
  if (video) {
    let loaded = false, userPaused = false;
    const setIcon = () => {
      const playing = !video.paused;
      filmToggle.innerHTML = `<span class="film__icon film__icon--${playing ? "pause" : "play"}"></span>`;
      filmToggle.setAttribute("aria-label", playing ? "Pause film" : "Play film");
    };
    const load = () => {
      if (loaded) return; loaded = true;
      video.src = window.innerWidth > 900 ? video.dataset.srcHd : video.dataset.srcSd;
    };
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) {
        load();
        if (!userPaused && !reduceMotion) video.play().catch(() => {});
      } else if (!video.paused) video.pause();
    }, { threshold: .35 }).observe(video);
    filmToggle.addEventListener("click", () => {
      load();
      if (video.paused) { userPaused = false; video.play().catch(() => {}); } else { userPaused = true; video.pause(); }
    });
    video.addEventListener("play", setIcon);
    video.addEventListener("pause", setIcon);
    setIcon();
  }

  /* ---------- Without GSAP (or reduced motion): show everything ---------- */
  const loader = document.getElementById("loader");
  if (!hasGSAP || reduceMotion) {
    root.classList.remove("js");
    loader.remove();
    body.classList.remove("is-loading");
    return;
  }

  /* =========================================================
     GSAP motion
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);

  // split hero title into characters
  document.querySelectorAll(".hero__title .split").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    text.split(/(\s+)/).forEach((word) => {
      if (/^\s+$/.test(word)) { el.appendChild(document.createTextNode(" ")); return; }
      const w = document.createElement("span");
      w.style.display = "inline-block"; w.style.whiteSpace = "nowrap";
      [...word].forEach((c) => {
        const s = document.createElement("span");
        s.className = "char"; s.textContent = c; s.setAttribute("aria-hidden", "true");
        w.appendChild(s);
      });
      el.appendChild(w);
    });
  });

  /* ---- Preloader → hero intro ---- */
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  intro
    .from(".loader__mark", { scale: .3, rotation: -120, opacity: 0, duration: .9, ease: "back.out(1.7)" })
    .from(".loader__word span", { y: 24, opacity: 0, stagger: .05, duration: .5 }, "-=.4")
    .to(".loader__bar i", { scaleX: 1, duration: .7, ease: "power2.inOut" }, "-=.3")
    .to(".loader__inner", { y: -30, opacity: 0, duration: .45, ease: "power2.in" }, "+=.1")
    .to(loader, { clipPath: "inset(0 0 100% 0)", duration: .8, ease: "expo.inOut" }, "-=.1")
    .add(() => { loader.remove(); body.classList.remove("is-loading"); })
    .fromTo(".header", { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .7, clearProps: "transform,opacity" }, "-=.45")
    .from(".hero__eyebrow", { y: 20, opacity: 0, duration: .6 }, "-=.5")
    .from(".hero__title .char", { yPercent: 115, rotate: 8, duration: .9, stagger: .022, ease: "power4.out" }, "-=.45")
    .from(".hero__lead", { y: 26, opacity: 0, duration: .7 }, "-=.6")
    .from(".hero__actions .btn", { y: 26, opacity: 0, stagger: .1, duration: .6 }, "-=.5")
    .from(".hero__facts li", { y: 20, opacity: 0, stagger: .1, duration: .5 }, "-=.4")
    .from(".hero__card--back", { x: -80, y: 60, rotation: -24, opacity: 0, duration: 1.1, ease: "expo.out" }, "-=1.3")
    .from(".hero__card--mid", { x: 90, y: 60, rotation: 24, opacity: 0, duration: 1.1, ease: "expo.out" }, "-=1.0")
    .from(".hero__card--front", { y: 140, scale: .85, opacity: 0, duration: 1.2, ease: "expo.out" }, "-=.9")
    .from(".hero__seal", { scale: 0, rotation: -180, duration: .9, ease: "back.out(1.8)" }, "-=.7")
    .from(".hero__scroll", { opacity: 0, y: -10, duration: .5 }, "-=.3")
    .from(".wa-float", { scale: 0, rotation: -90, duration: .7, ease: "back.out(2)" }, "-=.3")
    .add(() => {
      const wa = document.querySelector(".wa-float");
      wa.classList.add("is-hinting");
      setTimeout(() => wa.classList.remove("is-hinting"), 3200);
    });

  /* ---- Hero: idle float + mouse parallax ---- */
  const cards = gsap.utils.toArray(".hero__card");
  cards.forEach((c, i) => gsap.to(c, { y: "+=14", duration: 3 + i * .6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.5 + i * .3 }));
  const stage = document.getElementById("heroStage");
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (finePointer) {
    const hero = document.querySelector(".hero");
    const movers = cards.map((c) => ({
      el: c, d: parseFloat(c.dataset.depth),
      x: gsap.quickTo(c, "x", { duration: .9, ease: "power3" }),
      r: gsap.quickTo(c, "rotationY", { duration: .9, ease: "power3" }),
      rx: gsap.quickTo(c, "rotationX", { duration: .9, ease: "power3" }),
    }));
    hero.addEventListener("mousemove", (e) => {
      const b = stage.getBoundingClientRect();
      const nx = (e.clientX - (b.left + b.width / 2)) / window.innerWidth;
      const ny = (e.clientY - (b.top + b.height / 2)) / window.innerHeight;
      movers.forEach((m) => { m.x(nx * 50 * m.d); m.r(nx * 14 * m.d); m.rx(-ny * 10 * m.d); });
    });
  }

  // hero scroll-out parallax
  gsap.to(".hero__content", { yPercent: -18, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__stage", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__glow", { scale: 1.4, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // marquee skews with scroll velocity
  const track = document.querySelector(".marquee__track");
  const skew = gsap.quickTo(track, "skewX", { duration: .5, ease: "power3" });
  ScrollTrigger.create({ onUpdate: (self) => skew(gsap.utils.clamp(-12, 12, self.getVelocity() / -250)) });

  /* ---- Generic reveals ---- */
  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    onEnter: (els) => gsap.fromTo(els, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .1, ease: "power3.out", overwrite: true }),
  });
  ScrollTrigger.batch(".reveal-card", {
    start: "top 90%",
    onEnter: (els) => gsap.fromTo(els, { y: 70, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: 1.1, stagger: .12, ease: "expo.out", overwrite: true }),
  });

  // product images: subtle inner parallax
  gsap.utils.toArray(".pcard__media img").forEach((img) => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: img.closest(".pcard"), start: "top bottom", end: "bottom top", scrub: true } });
  });

  // promise counters
  gsap.utils.toArray(".stat__num").forEach((el) => {
    const end = parseFloat(el.dataset.count), suffix = el.dataset.suffix || "";
    const obj = { v: end === 0 ? 9 : 0 };
    ScrollTrigger.create({
      trigger: el, start: "top 85%", once: true,
      onEnter: () => gsap.to(obj, { v: end, duration: 1.8, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(obj.v) + suffix; } }),
    });
  });

  // film player scales up as it enters
  gsap.fromTo(".film__player", { scale: .88, borderRadius: 60 }, { scale: 1, borderRadius: 28, ease: "none", scrollTrigger: { trigger: ".film__player", start: "top bottom", end: "center center", scrub: true } });

  // kitchen tiles drift at different speeds
  gsap.utils.toArray(".ktile").forEach((t) => {
    gsap.fromTo(t.querySelector("img"), { yPercent: -5, scale: 1.14 }, { yPercent: 5, scale: 1.14, ease: "none", scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---- 3D tilt on product cards ---- */
  if (finePointer) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const rx = gsap.quickTo(card, "rotationX", { duration: .6, ease: "power3" });
      const ry = gsap.quickTo(card, "rotationY", { duration: .6, ease: "power3" });
      gsap.set(card, { transformPerspective: 900 });
      card.addEventListener("mousemove", (e) => {
        const b = card.getBoundingClientRect();
        ry(((e.clientX - b.left) / b.width - .5) * 10);
        rx(-((e.clientY - b.top) / b.height - .5) * 10);
      });
      card.addEventListener("mouseleave", () => { rx(0); ry(0); });
    });

    /* ---- Magnetic buttons ---- */
    document.querySelectorAll(".magnetic").forEach((btn) => {
      const x = gsap.quickTo(btn, "x", { duration: .5, ease: "power3" });
      const y = gsap.quickTo(btn, "y", { duration: .5, ease: "power3" });
      btn.addEventListener("mousemove", (e) => {
        const b = btn.getBoundingClientRect();
        x((e.clientX - b.left - b.width / 2) * .25);
        y((e.clientY - b.top - b.height / 2) * .35);
      });
      btn.addEventListener("mouseleave", () => { x(0); y(0); });
    });
  }

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
