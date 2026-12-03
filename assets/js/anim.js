/* الأنيميشن: خلفية الهيرو، الظهور مع السكرول، عدّاد الأرقام، الهيدر وقت السكرول */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-anim");

  /* زخارف الهيرو (في الصفحة الرئيسية مكتوبة جاهزة في الـ HTML علشان صورة الخلفية تظهر بدري) */
  const hero = document.querySelector(".hero");
  if (hero && !hero.querySelector(".hero-art")) {
    hero.insertAdjacentHTML("afterbegin", `
      <div class="hero-art" aria-hidden="true">
        <svg viewBox="0 0 1440 700" preserveAspectRatio="xMidYMid slice">
          <defs><pattern id="hp" width="56" height="56" patternUnits="userSpaceOnUse"><g fill="none" stroke="var(--primary)" stroke-opacity=".05"><rect x="14" y="14" width="28" height="28"/><rect x="14" y="14" width="28" height="28" transform="rotate(45 28 28)"/></g></pattern>
          <radialGradient id="hm" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
          <mask id="hmask"><rect width="1440" height="700" fill="url(#hm)"/></mask></defs>
          <rect width="1440" height="700" fill="url(#hp)" mask="url(#hmask)"/>
          <g fill="none" stroke="var(--primary)" stroke-width="1.5">
            <g class="spin" stroke-opacity=".25"><rect x="1120" y="80" width="180" height="180"/><rect x="1120" y="80" width="180" height="180" transform="rotate(45 1210 170)"/><circle cx="1210" cy="170" r="128"/></g>
            <rect class="float" x="180" y="120" width="54" height="54" transform="rotate(45 207 147)" stroke-opacity=".5"/>
            <circle class="float f2" cx="300" cy="520" r="22" stroke-opacity=".45"/>
            <rect class="float f3" x="1050" y="500" width="34" height="34" stroke-opacity=".5"/>
            <path class="float f2" d="M110 380 l18 -30 l18 30z" stroke-opacity=".45"/>
          </g>
          <path d="M0 640 C 320 580, 620 690, 940 630 S 1300 590, 1440 620 V700 H0Z" fill="var(--deep)" fill-opacity=".5"/>
        </svg>
      </div>`);
  }

  /* حركة ضربات الفرشاة في الهيدر */
  document.querySelectorAll(".site-header .art g[fill=none] path").forEach((p, i) => p.classList.add("stroke", "s" + ((i % 3) + 1)));

  /* الهيدر يصغر مع السكرول */
  const header = document.querySelector(".site-header");
  let ticking = false, last = null;
  const apply = () => { ticking = false; const on = window.scrollY > 40; if (on !== last) { last = on; if (header) header.classList.toggle("scrolled", on); } };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };
  window.addEventListener("scroll", onScroll, { passive: true }); requestAnimationFrame(apply);

  /* عدّاد الأرقام */
  const count = (el) => {
    const m = el.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
    if (!m || reduce) return;
    const [, pre, num, post] = m, target = +num, dur = 1600, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + Math.round(target * e) + post;
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = pre + "0" + post;
    requestAnimationFrame(step);
  };

  if (reduce || !("IntersectionObserver" in window)) return;

  /* الظهور مع السكرول */
  const sel = [".section h2", ".section-head", ".card", ".service-row", ".steps li", ".sectors li", ".logo-box", ".ba", ".tool", ".aud-card", "details", ".checks li", ".cta-inner", ".stats li", ".two-col > img", ".filters"].join(",");
  const els = [...document.querySelectorAll(sel)].filter((el) => !el.closest(".hero, .modal, .site-header, .site-footer"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      if (en.target.matches(".stats li")) count(en.target.querySelector("strong"));
      io.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  els.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.matches(sel));
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 0.09 + "s");
    el.classList.add("reveal");
    io.observe(el);
  });

  /* العناصر اللي بتتضاف بعدين (زي فلتر المشاريع) تفضل ظاهرة */
  document.addEventListener("click", (e) => {
    if (e.target.closest(".chip")) document.querySelectorAll("#projects-all .reveal").forEach((c) => c.classList.add("in"));
  });
})();
