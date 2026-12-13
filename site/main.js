(() => {
  const WA_PHONE = "905061256025";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const waLink = (text) => `https://api.whatsapp.com/send?phone=${WA_PHONE}&text=${encodeURIComponent(text)}`;

  /* ---------- Mobile nav ---------- */
  const nav = $(".nav");
  const burger = $(".nav__burger");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__links a").forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }));

  /* ---------- Door studio ---------- */
  const door = $(".door");
  const modelNames = { lake: "Lake Çizgi", asimetrik: "Asimetrik", klasik: "Klasik Panel", celik: "Çelik" };
  const state = { model: "lake", color: "#efebe4", colorName: "Beyaz Lake" };
  const studioWa = $("#studio-wa");

  const isDark = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 < 110;
  };

  const renderDoor = (animate) => {
    door.style.setProperty("--door", state.color);
    door.classList.toggle("is-dark", isDark(state.color));
    $$(".door .m").forEach((g) => g.classList.toggle("is-on", g.classList.contains(`m--${state.model}`)));
    $("#sel-model").textContent = modelNames[state.model];
    $("#sel-color").textContent = state.colorName;
    studioWa.href = waLink(`Merhaba, web sitenizden yazıyorum. ${modelNames[state.model]} model, ${state.colorName} renk kapı için fiyat almak istiyorum.`);
    if (animate && hasGsap && !reduce) {
      gsap.fromTo(".door__leaf", { rotateY: 0 }, { rotateY: -28, duration: 0.45, ease: "power2.out", yoyo: true, repeat: 1, transformPerspective: 900 });
    }
  };

  const selectIn = (btns, active) => btns.forEach((b) => {
    const on = b === active;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-checked", String(on));
  });

  const modelBtns = $$("[data-model]");
  modelBtns.forEach((b) => b.addEventListener("click", () => {
    state.model = b.dataset.model;
    selectIn(modelBtns, b);
    renderDoor(true);
  }));
  const colorBtns = $$("[data-color]");
  colorBtns.forEach((b) => {
    b.setAttribute("role", "radio");
    b.addEventListener("click", () => {
      state.color = b.dataset.color;
      state.colorName = b.dataset.name;
      selectIn(colorBtns, b);
      renderDoor(false);
    });
  });
  renderDoor(false);

  /* ---------- Quote form -> WhatsApp (no data is stored or sent to a server) ---------- */
  $("#quote").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const name = f.ad.value.trim();
    if (!name) { f.ad.classList.add("is-invalid"); f.ad.focus(); return; }
    f.ad.classList.remove("is-invalid");
    const urunler = $$('input[name="urun"]:checked', f).map((i) => i.value).join(", ") || "Belirtilmedi";
    const msg = `Merhaba, ben ${name}. (${f.ilce.value})\nİlgilendiğim ürünler: ${urunler}${f.not.value.trim() ? `\nNot: ${f.not.value.trim()}` : ""}`;
    window.open(waLink(msg), "_blank", "noopener");
  });

  /* ---------- Card spotlight ---------- */
  $$(".pcard").forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`);
    c.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));

  if (!hasGsap || reduce) {
    document.body.classList.remove("is-loading");
    $$("[data-count]").forEach((el) => { el.textContent = Number(el.dataset.count).toLocaleString("tr-TR") + (el.dataset.suffix || ""); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  document.body.classList.add("is-loading");

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -20, duration: 1.4 });
    }));
  }

  /* ---------- Hide nav on scroll down ---------- */
  let lastY = 0;
  ScrollTrigger.create({
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle("is-hidden", y > lastY && y > 300 && !nav.classList.contains("is-open"));
      lastY = y;
    },
  });

  /* ---------- Split headings into words ---------- */
  $$("[data-split]").forEach((el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "word";
            const inner = document.createElement("span");
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    gsap.from($$(".word > span", el), {
      yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.045,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  /* ---------- Generic reveals ---------- */
  $$("[data-reveal]").forEach((el) => {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });

  /* ---------- Intro: door opens ---------- */
  const count = $(".loader__count");
  const counter = { v: 0 };
  const intro = gsap.timeline({
    onComplete: () => {
      document.body.classList.remove("is-loading");
      $(".loader").remove();
      lenis && lenis.start();
    },
  });
  intro
    .to(counter, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => { count.textContent = Math.round(counter.v); } })
    .to(".loader__brand", { opacity: 0, scale: 0.9, duration: 0.4 }, "+=0.1")
    .to(".loader__leaf--l", { rotateY: 92, duration: 1.4, ease: "power3.inOut" }, "<0.1")
    .to(".loader__leaf--r", { rotateY: -92, duration: 1.4, ease: "power3.inOut" }, "<")
    .to(".loader", { opacity: 0, duration: 0.4 }, "-=0.35")
    .from(".nav", { y: -110, opacity: 0, duration: 1, ease: "expo.out", clearProps: "transform,opacity" }, "-=0.9")
    .from(".hero__title .line > span", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.1 }, "-=1")
    .to(".hero__door", { clipPath: "inset(0% 0 0 0 round 240px 240px 18px 18px)", duration: 1.5, ease: "expo.inOut" }, "-=1.3")
    .from(".hero__img", { scale: 1.35, duration: 1.8, ease: "expo.out" }, "<0.2")
    .from([".hero .eyebrow", ".hero__lead", ".hero__actions"], { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1 }, "-=1.4")
    .from([".hero__badge", ".hero__chip"], { scale: 0, opacity: 0, duration: 0.9, ease: "back.out(1.7)", stagger: 0.12 }, "-=1");

  /* Hero parallax */
  gsap.to(".hero__img", { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__copy", { yPercent: 20, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__chip--a", { y: -80, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__chip--b", { y: -150, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* Marquee speeds up with scroll velocity */
  const track = $(".marquee__track");
  ScrollTrigger.create({
    onUpdate: (self) => {
      const v = Math.min(Math.abs(self.getVelocity()) / 400, 4);
      track.style.animationDuration = `${38 / (1 + v)}s`;
    },
  });

  /* Product image parallax */
  $$(".pcard__media img").forEach((img) => {
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.closest(".pcard"), scrub: true } });
  });

  /* Studio door entrance */
  gsap.from(".door", { y: 60, rotateY: -35, transformPerspective: 1000, opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".studio__stage", start: "top 75%" } });

  /* Counters */
  $$("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    const o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 2, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
      onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString("tr-TR") + (el.dataset.suffix || ""); },
    });
  });

  /* Horizontal projects */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 761px)", () => {
    const trackEl = $(".projects__track");
    const dist = () => trackEl.scrollWidth - window.innerWidth + $(".projects__head").offsetWidth * 0.2;
    gsap.to(trackEl, {
      x: () => -Math.max(0, dist()),
      ease: "none",
      scrollTrigger: { trigger: ".projects", pin: ".projects__pin", start: "top top", end: () => `+=${dist()}`, scrub: 1, invalidateOnRefresh: true },
    });
    $$(".proj__img").forEach((p) => gsap.fromTo(p, { xPercent: 8 }, { xPercent: -8, ease: "none", scrollTrigger: { trigger: ".projects", start: "top top", end: () => `+=${dist()}`, scrub: true } }));
  });

  /* Process line */
  gsap.to(".process__line span", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 75%", end: "bottom 50%", scrub: true } });

  /* Footer word */
  gsap.from(".footer__big", { yPercent: 40, opacity: 0, ease: "none", scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true } });

  /* ---------- Cursor + magnetic buttons ---------- */
  if (window.matchMedia("(hover: hover)").matches) {
    const cursor = $(".cursor");
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3" });
    window.addEventListener("pointermove", (e) => { cursor.classList.add("is-on"); xTo(e.clientX); yTo(e.clientY); });
    $$("a, button, .pcard, .proj").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4, ease: "power3.out" });
      });
      el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, .4)" }));
    });
  }

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
