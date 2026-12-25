/* حركة الرئيسية: نفس الزخارف والـ reveal، لكن العمل خارج الشاشة يتجهز عند الاقتراب. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-anim");
  document.querySelectorAll(".site-header .art g[fill=none] path").forEach((p, i) => p.classList.add("stroke", "s" + ((i % 3) + 1)));

  const header = document.querySelector(".site-header");
  let ticking = false, last = null;
  const apply = () => {
    ticking = false;
    const on = window.scrollY > 40;
    if (on !== last) { last = on; if (header) header.classList.toggle("scrolled", on); }
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(apply); }
  }, { passive: true });
  if (window.scrollY > 40 || (header && header.classList.contains("scrolled"))) requestAnimationFrame(apply);
  if (reduce || !("IntersectionObserver" in window)) return;

  // Don't replace already visible, server-rendered numbers with 0 during startup.
  // Animate later entries only following real interaction, and update at most 30fps.
  let interacted = false;
  const interactionEvents = ["pointerdown", "touchstart", "keydown", "scroll"];
  const markInteraction = () => {
    interacted = true;
    interactionEvents.forEach((type) => removeEventListener(type, markInteraction));
  };
  interactionEvents.forEach((type) => addEventListener(type, markInteraction, { passive: true }));
  const count = (el) => {
    if (!interacted || !el) return;
    const match = el.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
    if (!match) return;
    const [, pre, num, post] = match, target = Number(num), start = performance.now();
    let previous = -1, previousTime = -Infinity;
    function step(t) {
      const k = Math.min(1, (t - start) / 1600);
      if (k === 1 || t - previousTime >= 1000 / 30) {
        const n = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (n !== previous) el.textContent = pre + n + post;
        previous = n;
        previousTime = t;
      }
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };

  const selector = [".section h2", ".section-head", ".card", ".service-row", ".steps li", ".sectors li", ".logo-box", ".ba", ".tool", ".aud-card", "details", ".checks li", ".cta-inner", ".stats li", ".two-col > img", ".filters"].join(",");
  const siblingIndices = new WeakMap();
  const index = (el) => {
    const parent = el.parentElement;
    if (!parent) return 0;
    let indices = siblingIndices.get(parent);
    if (!indices) {
      indices = new Map([...parent.children].filter((c) => c.matches(selector)).map((c, i) => [c, i]));
      siblingIndices.set(parent, indices);
    }
    return Math.min(indices.get(el) || 0, 6);
  };
  const visible = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      el.classList.add("in");
      if (el.matches(".stats li")) count(el.querySelector("strong"));
      visible.unobserve(el);
    }
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

  // No style writes / animation setup on the entire DOM during initial render.
  // Already-visible elements stay visible, including fast scrolling or anchor jumps.
  const near = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      near.unobserve(el);
      const rect = entry.boundingClientRect;
      if (rect.top < innerHeight && rect.bottom > 0) {
        if (el.matches(".stats li")) count(el.querySelector("strong"));
        continue;
      }
      el.style.setProperty("--d", index(el) * 0.09 + "s");
      el.classList.add("reveal");
      visible.observe(el);
    }
  }, { rootMargin: "250px 0px", threshold: 0 });
  // Register elements section-by-section only when the section approaches the
  // viewport. This also avoids forcing layout inside content-visibility:auto.
  const sections = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      sections.unobserve(entry.target);
      for (const el of entry.target.querySelectorAll(selector)) near.observe(el);
    }
  }, { rootMargin: "350px 0px", threshold: 0 });
  for (const section of document.querySelectorAll("main > section:not(.hero)")) sections.observe(section);
  // If reached by keyboard before the observer fires, never hide focused content.
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest(".reveal");
    if (el) { el.classList.add("in"); visible.unobserve(el); }
  });
})();
