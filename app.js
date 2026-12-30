(() => {
  const WA = "6287787755216";
  let lang = "en";

  const bar = document.getElementById("scrollProgress");
  if (bar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];

  if (!reducedMotion && hasLenis) {
    const lenis = new window.Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -74 }); }
      });
    });
  }

  // Bespoke industrial lab GSAP motion (Core Coffee Lab: ScrambleText lab specs + snappy mechanical reveals)
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    if (window.ScrambleTextPlugin) plugins.push(window.ScrambleTextPlugin);
    window.gsap.registerPlugin(...plugins);
    masks.forEach((m) => m.classList.add("is-visible"));

    const tag = document.querySelector(".mono-tag");
    const tl = window.gsap.timeline({ defaults: { ease: "expo.out" } });
    if (tag && window.ScrambleTextPlugin) {
      const finalTag = tag.textContent;
      tl.to(tag, { duration: 0.75, scrambleText: { text: finalTag, chars: "0123456789ABCDEF·:", speed: 0.4 } }, 0);
    }
    const h1Span = document.querySelector(".hero h1 > span");
    if (h1Span && window.SplitText) {
      const sp = window.SplitText.create(h1Span, { type: "words", mask: "words" });
      splits.push(sp);
      tl.from(sp.words, { yPercent: 108, duration: 0.8, stagger: 0.05, clearProps: "transform" }, 0.1);
    } else if (h1Span) {
      tl.from(h1Span, { yPercent: 105, duration: 0.8, clearProps: "transform" }, 0.1);
    }
    tl.from(".hero-copy", { y: 16, opacity: 0, duration: 0.55, clearProps: "transform,opacity" }, 0.35)
      .from(".hero-btns > *", { y: 14, opacity: 0, duration: 0.45, stagger: 0.08, clearProps: "transform,opacity" }, 0.45)
      .from(".hero-shot img", { clipPath: "inset(0 0 100% 0)", duration: 0.9, clearProps: "clipPath" }, 0.15)
      .from(".spec-cell", { y: 14, opacity: 0, duration: 0.45, stagger: 0.07, clearProps: "transform,opacity" }, 0.55);

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105, duration: 0.75, ease: "expo.out", clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".reel-card", {
      y: 26, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".reel-grid", start: "top 84%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    masks.forEach((m) => io.observe(m));
    setTimeout(() => masks.forEach((m) => m.classList.add("is-visible")), 1300);
  } else {
    masks.forEach((m) => m.classList.add("is-visible"));
  }

  const navBtn = document.getElementById("navBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  navBtn?.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    navBtn.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
  });
  mobileMenu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    navBtn?.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
  }));

  // Tabs
  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabs.forEach((t) => {
        const active = t.dataset.tab === target;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        const active = p.id === `panel-${target}`;
        p.classList.toggle("active", active);
        p.hidden = !active;
        if (active && !reducedMotion && hasGSAP) {
          window.gsap.fromTo(
            p.querySelectorAll(".lab-card"),
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: "power2.out", clearProps: "transform,opacity" }
          );
        }
      });
    });
  });

  // Preset links pre-select dropdown
  const presetMap = {
    "course-latte": "Latte Art & Milk Texturing Course",
    "course-brew": "Manual Brew & Chemex Workshop",
    "course-barista": "Barista Fundamentals Course",
    "beans-retail": "Retail Roasted Beans (250g / 1kg)",
    "beans-wholesale": "Wholesale Café / Villa Bean Inquiry",
    "visit": "Coffee Bar Visit / Tasting"
  };
  const cType = document.getElementById("cType");
  document.querySelectorAll("[data-preset]").forEach((el) => {
    el.addEventListener("click", () => {
      const val = presetMap[el.dataset.preset];
      if (val && cType) cType.value = val;
    });
  });

  // Default date to next weekday
  const cDate = document.getElementById("cDate");
  if (cDate) {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    if (d.getDay() === 6) d.setDate(d.getDate() + 2);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    cDate.value = d.toISOString().split("T")[0];
  }

  const dict = window.SITE_I18N || {};

  document.getElementById("coreForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = cType?.value || "Barista Course";
    const date = cDate?.value || "";
    const qty = document.getElementById("cQty")?.value.trim();
    const name = document.getElementById("cName")?.value.trim();
    const notes = document.getElementById("cNotes")?.value.trim();
    const t = dict[lang] || dict.en || {};
    const lines = t._wa ? t._wa(name, type, date, qty, notes) : [
      "Hi Core Coffee Lab & Roastery,",
      name ? `My name is ${name}. I'd like to inquire about:` : "I'd like to inquire about:",
      `Request: ${type}`, date ? `Preferred date: ${date}` : null,
      qty ? `Quantity / People: ${qty}` : null, notes ? `Notes: ${notes}` : null,
      "Could you share availability and details? Thanks!"
    ];
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
  });

  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (next, persist = true) => {
    if (!next || !dict[next]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (typeof dict[lang][k] === "string") el.textContent = dict[lang][k];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && dict[saved] && saved !== "en") applyLang(saved, false);
  } catch {}
})();
