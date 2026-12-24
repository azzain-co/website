/* الهيدر والفوتر وعرض البيانات من data.js */
(function () {
  const page = document.body.dataset.page || "home";
  const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const nav = [
    ["home", T("/", "/en/"), T("الرئيسية", "Home")],
    ["about", `${ROOT}about`, T("من نحن", "About")],
    ["projects", `${ROOT}projects`, T("مجالات أعمالنا", "Our work")],
    ...(LANG === "ar" ? [["articles", "/articles", "مقالات زينوفا"]] : []),
    ["contact", `${ROOT}contact`, T("تواصل معنا", "Contact")]
  ];

  /* نقشة نجمة ثمانية + ضربات فرشاة: بتاخد ألوانها من الباليتة */
  const star = (id, size, op) => `
    <pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="var(--primary)" stroke-opacity="${op}" stroke-width="1">
        <rect x="${size * .25}" y="${size * .25}" width="${size * .5}" height="${size * .5}"/>
        <rect x="${size * .25}" y="${size * .25}" width="${size * .5}" height="${size * .5}" transform="rotate(45 ${size / 2} ${size / 2})"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${size * .08}"/>
      </g>
    </pattern>`;
  const mark = `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true">
      <rect x="9" y="9" width="30" height="30" rx="3" transform="rotate(45 24 24)" fill="none" stroke="var(--primary)" stroke-width="2.5"/>
      <rect x="14" y="14" width="20" height="20" rx="2" transform="rotate(45 24 24)" fill="var(--primary)" fill-opacity=".18"/>
      <path d="M18 31 V23 A6 6 0 0 1 30 23 V31 M15.5 31 H32.5 M24 17 V14" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  const logo = `<a href="${T("/", "/en/")}" class="logo">${mark}<span class="logo-text"><b>${T("زينوفا", "ZAINOVA")}</b><small>${T("ZAINOVA", "زينوفا")}</small></span></a>`;

  /* قائمة كشف تسربات المياه المنسدلة (العربي بس): 3 أعمدة على الكمبيوتر، أكورديون على الموبايل */
  const LEAK = "services/water-leak-detection";
  const MI = {
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    faucet: '<path d="M3 9h9a4 4 0 0 1 4 4v1"/><path d="M7 5h6M10 5v4"/><path d="M16 17v3"/><path d="M3 13h5"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    shower: '<path d="M5 21V9a5 5 0 0 1 10 0"/><path d="M11 9h8"/><path d="M13 13v1M16 13v1M19 13v1M14.5 16.5v1M17.5 16.5v1"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    tank: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M8 7V5h8v2M4 12h16"/>',
    pool: '<path d="M3 18c2 0 2-1.5 4.5-1.5S10 18 12 18s2-1.5 4.5-1.5S19 18 21 18"/><path d="M8 14V6a2 2 0 0 1 4 0M16 14V6a2 2 0 0 0-4 0M8 10h8"/>',
    tiles: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
    pipe: '<path d="M3 7h8a3 3 0 0 1 3 3v11"/><path d="M3 11h6a1 1 0 0 1 1 1v9"/><path d="M14 15h7"/>',
    signal: '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9.5 9.5 0 0 0 0 13M18.5 5.5a9.5 9.5 0 0 1 0 13"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M2.5 12h3M18.5 12h3M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>',
    drop: '<path d="M12 3c-3.5 4.6-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.4-6-11z"/>',
    damp: '<path d="M12 3c-3 4-5 7-5 9.5a5 5 0 0 0 10 0C17 10 15 7 12 3z"/><path d="M4 21h16"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="M12 2.5c-4 5.2-7 9-7 12.3a7 7 0 0 0 14 0c0-3.3-3-7.1-7-12.3z"/><path d="m9 14.5 2.2 2.2 4-4"/>',
    flame: '<path d="M12 3c.5 3 4.5 5 4.5 10a4.5 4.5 0 0 1-9 0c0-2.4 1.2-4 2.5-5.2.2 1.8 1 2.9 2 3.2-.4-2.8-.6-5.3 0-8z"/>'
  };
  const mi = (n) => `<svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MI[n]}</svg>`;
  /* القوائم بتعرض الخدمات الفرعية بس؛ المدن ليها قسم موحد في الصفحة الرئيسية */
  const leakTypes = [
    ["villas", "كشف تسربات المياه في الفلل والمنازل", "home"],
    ["bathrooms-kitchens", "كشف تسربات الحمامات والمطابخ", "shower"],
    ["roofs", "كشف تسربات الأسطح", "layers"],
    ["tanks", "كشف تسربات الخزانات", "tank"],
    ["pools", "كشف تسربات المسابح", "pool"],
    ["under-tiles", "كشف تسربات المياه تحت البلاط", "tiles"],
    ["pipes-walls", "كشف تسربات المواسير والجدران", "pipe"]
  ];
  const leakSvcs = [
    ["no-demolition", "كشف تسربات المياه بدون تكسير", "signal"],
    ["repair", "معالجة وإصلاح تسربات المياه", "gear"],
    ["water-bill", "فحص أسباب ارتفاع فاتورة المياه", "drop"],
    ["dampness", "معالجة الرطوبة وتسربات الجدران", "damp"],
    ["waterproofing", "العزل المائي ومعالجة التسربات", "shield"]
  ];
  const here = location.pathname.replace(/\/$/, "");
  const sub = (list, base = LEAK) => list.map(([s, t, ic]) => `<a href="/${base}/${s}"${here === `/${base}/${s}` ? ' class="active" aria-current="page"' : ""}>${mi(ic)}<span>${t}</span></a>`).join("");
  const col = (icon, title, list, extra = "", base = LEAK) => `
            <div class="mm-col">
              <button type="button" class="mm-head" aria-expanded="false">${mi(icon)}<span>${title}</span><i aria-hidden="true">⌄</i></button>
              <div class="mm-list">${sub(list, base)}${extra}</div>
            </div>`;
  const leakMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-leak">
          <a href="/${LEAK}" class="dd-top${page === "leaks" ? " active" : ""}"${here === `/${LEAK}` ? ' aria-current="page"' : ""}>كشف تسربات المياه</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="leak-mega" aria-label="قائمة كشف تسربات المياه"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-2" id="leak-mega">
            ${col("faucet", "كشف التسربات حسب النوع", leakTypes)}
            ${col("tools", "خدمات الكشف والمعالجة", leakSvcs)}
            <a class="mm-cta" href="/${LEAK}/no-demolition"><span><b>كشف وإصلاح التسربات</b><small>بأحدث الأجهزة وبدون تكسير</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة خدمات العزل المنسدلة: نفس تصميم قائمة التسربات */
  const INS = "services/insulation";
  Object.assign(MI, {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    warehouse: '<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-7h10v7M7 17h10"/>',
    base: '<path d="M3 10h18M3 15h18M3 20h18"/><path d="M8 10v5M16 10v5M12 15v5"/>',
    sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
    spray: '<rect x="5" y="9" width="8" height="12" rx="2"/><path d="M7 9V6h4v3M13 6h2M17 4v1M19 6h1M17 8v1"/>',
    roll: '<circle cx="7" cy="8" r="4"/><path d="M7 12h13v6H7M7 4h13v4"/>',
    brush: '<path d="M14 3l7 7-6 6-7-7z"/><path d="M8 9l-5 5v7h7l5-5"/>',
    cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    wool: '<path d="M4 7c3-3 5 3 8 0s5 3 8 0M4 12c3-3 5 3 8 0s5 3 8 0M4 17c3-3 5 3 8 0s5 3 8 0"/>',
    slope: '<path d="M3 19h18L3 9z"/><path d="M8 14h3"/>'
  });
  const insPlaces = [
    ["roofs", "عزل الأسطح", "home"],
    ["water-tanks", "عزل خزانات المياه", "tank"],
    ["bathrooms-kitchens", "عزل الحمامات والمطابخ", "shower"],
    ["sheds-warehouses", "عزل الشينكو والهناجر والمستودعات", "warehouse"],
    ["pools", "عزل المسابح", "pool"],
    ["foundations-basements", "عزل الأساسات والبدرومات", "base"]
  ];
  const insKinds = [
    ["waterproofing", "العزل المائي", "drop"],
    ["thermal", "العزل الحراري", "sun"],
    ["acoustic", "العزل الصوتي", "sound"],
    ["foam-concrete-slopes", "الصبة الرغوية وعمل الميول", "slope"],
    ["old-insulation-repair", "معالجة وإصلاح العزل القديم", "gear"]
  ];
  const insMats = [
    ["polyurethane-foam", "عزل الفوم بولي يوريثان", "spray"],
    ["bitumen-membranes", "عزل الرولات والبيتومين", "roll"],
    ["epoxy", "عزل الإيبوكسي", "brush"],
    ["cementitious", "العزل الأسمنتي", "cube"],
    ["rubber-acrylic", "العزل المطاطي والأكريليك", "layers"],
    ["rock-wool", "العزل بالصوف الصخري", "wool"]
  ];
  const insMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-ins">
          <a href="/${INS}" class="dd-top${page === "insulation" ? " active" : ""}"${here === `/${INS}` ? ' aria-current="page"' : ""}>خدمات العزل</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="ins-mega" aria-label="قائمة خدمات العزل"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-3" id="ins-mega">
            ${col("home", "العزل حسب المكان", insPlaces, "", INS)}
            ${col("shield", "أنواع العزل والمعالجة", insKinds, "", INS)}
            ${col("layers", "مواد وتقنيات العزل", insMats, "", INS)}
            <a class="mm-cta" href="/${INS}#request"><span><b>اطلب خدمة العزل</b><small>معاينة وتحديد المادة المناسبة لمبناك</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة السباكة والأعمال الصحية: تمديدات الغاز مش ظاهرة لحد اعتماد التراخيص */
  const PLB = "services/plumbing";
  const plbBuild = [
    ["plumbing-installation", "تأسيس وتشطيب السباكة", "pipe"],
    ["water-pipe-installation", "تمديدات المياه", "faucet"],
    ["sanitary-fixtures", "تركيب الأدوات الصحية", "shower"],
    ["water-tank-installation", "تركيب الخزانات والعوامات", "tank"],
    ["bathroom-kitchen-plumbing", "سباكة الحمامات والمطابخ", "home"]
  ];
  const plbDrain = [
    ["drain-cleaning", "تسليك المجاري بالضغط", "drop"],
    ["sewer-network", "شبكات الصرف الصحي", "base"],
    ["septic-tank-pumping", "شفط البيارات", "tank"],
    ["sewer-camera-inspection", "فحص المجاري بالكاميرا", "signal"],
    ["emergency-plumbing", "صيانة وطوارئ السباكة", "tools"],
    ["water-tank-cleaning", "تنظيف وتعقيم الخزانات", "tank"]
  ];
  const plbSystems = [
    ["water-heaters", "سخانات المياه", "drop"],
    ["solar-water-heaters", "السخانات الشمسية", "sun"],
    ["water-pumps", "المضخات والغطاسات", "gear"],
    ["commercial-plumbing", "عقود صيانة المنشآت", "warehouse"],
    ["gas-pipe-installation", "تمديدات الغاز", "flame"]
  ];
  const plbMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-plb">
          <a href="/${PLB}" class="dd-top${page === "plumbing" ? " active" : ""}"${here === `/${PLB}` ? ' aria-current="page"' : ""}>السباكة الصحية</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="plb-mega" aria-label="قائمة السباكة الصحية"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-3" id="plb-mega">
            ${col("tools", "التأسيس والتركيب", plbBuild, "", PLB)}
            ${col("pipe", "الصرف والصيانة", plbDrain, "", PLB)}
            ${col("gear", "الأنظمة المتخصصة", plbSystems, "", PLB)}
            <a class="mm-cta" href="/${PLB}#request"><span><b>اطلب خدمة السباكة</b><small>معاينة وتشخيص قبل أي إصلاح</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة تركيب الرخام والسيراميك: عمود واحد، وجلي وتلميع الرخام مش ظاهر لحد اعتماد الإدارة */
  const MRB = "services/marble-ceramic";
  MI.stairs = '<path d="M3 20h5v-5h5v-5h5V5h3"/>';
  MI.wall = '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M9 14.7V20"/>';
  MI.counter = '<path d="M3 11h18v3H3z"/><path d="M5 14v7h14v-7M12 14v7"/><path d="M15 11V6a2 2 0 0 1 4 0"/>';
  const mrbSvcs = [
    ["marble-installation", "تركيب الرخام", "layers"],
    ["marble-walls", "تركيب رخام الجدران", "wall"],
    ["marble-kitchen-countertops", "تركيب رخام المطابخ", "counter"],
    ["marble-stairs", "تركيب رخام الدرج", "stairs"],
    ["ceramic-porcelain", "تركيب السيراميك والبورسلان", "tiles"]
  ];
  const mrbMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-mrb">
          <a href="/${MRB}" class="dd-top${page === "marble" ? " active" : ""}"${here === `/${MRB}` ? ' aria-current="page"' : ""}>الرخام والسيراميك</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="mrb-mega" aria-label="قائمة تركيب الرخام والسيراميك"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-2" id="mrb-mega">
            ${col("tiles", "خدمات الرخام والسيراميك", mrbSvcs, "", MRB)}
            <a class="mm-cta" href="/${MRB}#request"><span><b>اطلب تركيب الرخام والسيراميك</b><small>معاينة الموقع وتجهيز الأرضية قبل التركيب</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة أعمال الكهرباء: عمود واحد بأربع خدمات */
  const ELC = "services/electrical";
  MI.bolt = '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>';
  MI.plug = '<path d="M9 2v6M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>';
  MI.panel = '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h3M8 11h3M8 15h3M14 7v2M14 11v2M14 15v2"/>';
  MI.bulb = '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>';
  MI.wrench = '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.3-.6-.6-2.3z"/>';
  MI.ac = '<rect x="3" y="5" width="18" height="8" rx="2"/><path d="M7 10h10M8 17l-1 2M12 16v3M16 17l1 2"/>';
  MI.intercom = '<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="8" r="2.5"/><path d="M9 14h6M9 17h6"/>';
  MI.ev = '<rect x="4" y="3" width="10" height="18" rx="2"/><path d="M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-2-2"/><path d="m9.5 7-2.5 5h4l-2.5 5"/>';
  MI.cam = '<path d="M3 6h13l2 3-2 3H3z"/><circle cx="8" cy="9" r="1.8"/><path d="M10 12v4H6M6 13v6"/>';
  const elcSvcs = [
    ["installation", "تأسيس وتمديد الكهرباء", "plug"],
    ["repairs", "صيانة الكهرباء وإصلاح الأعطال", "wrench"],
    ["panels", "لوحات الكهرباء والقواطع", "panel"],
    ["lighting", "الإنارة والأفياش والمفاتيح", "bulb"],
    ["ac-wiring", "تمديدات كهرباء المكيفات", "ac"],
    ["intercom", "الإنتركم وجرس الباب", "intercom"],
    ["ev-charger-installation", "شاحن السيارة الكهربائية", "ev"],
    ["cctv-installation", "كاميرات المراقبة", "cam"]
  ];
  const elcMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-elc">
          <a href="/${ELC}" class="dd-top${page === "electrical" ? " active" : ""}"${here === `/${ELC}` ? ' aria-current="page"' : ""}>الكهرباء</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="elc-mega" aria-label="قائمة أعمال الكهرباء"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-2" id="elc-mega">
            ${col("bolt", "خدمات الكهرباء", elcSvcs, "", ELC)}
            <a class="mm-cta" href="/${ELC}#request"><span><b>احجز معاينة كهرباء</b><small>معاينة وتحديد نطاق العمل قبل التنفيذ</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة خدمات المسابح: صفحات القسم والصفحات المشتركة مع التسربات والعزل */
  MI.cycle = '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/>';
  const POL = "services/pools";
  const polItems = [["/" + POL + "/renovation", "ترميم وتجديد المسابح", "tools"], ["/" + POL + "/maintenance", "صيانة وتنظيف المسابح", "cycle"], ["/" + LEAK + "/pools", "كشف تسربات المسابح", "drop"], ["/" + INS + "/pools", "عزل المسابح", "layers"]];
  const polMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-pools">
          <a href="/${POL}" class="dd-top${page === "pools" ? " active" : ""}"${here === `/${POL}` ? ' aria-current="page"' : ""}>خدمات المسابح</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="pol-mega" aria-label="قائمة خدمات المسابح"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-2" id="pol-mega">
            <div class="mm-col">
              <button type="button" class="mm-head" aria-expanded="false">${mi("pool")}<span>خدمات المسابح</span><i aria-hidden="true">⌄</i></button>
              <div class="mm-list">${polItems.map(([h, t, ic]) => `<a href="${h}"${here === h && h.startsWith("/" + POL) ? ' class="active" aria-current="page"' : ""}>${mi(ic)}<span>${t}</span></a>`).join("")}</div>
            </div>
            <a class="mm-cta" href="/${POL}#request"><span><b>احجز معاينة مسبح</b><small>نفحص المسبح ونحدد الخدمة المناسبة له</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة مكافحة الحشرات والتعقيم: الروابط لأقسام داخل صفحة القسم لحد ما كل خدمة تاخد صفحتها */
  MI.pst_bug = "<rect x=\"7\" y=\"9\" width=\"10\" height=\"11\" rx=\"5\"/><path d=\"M8.5 9a3.5 3.5 0 0 1 7 0M12 9v11M3 13h4M17 13h4M4 8l3 2M20 8l-3 2M4 19l3-2M20 19l-3-2\"/>";
  MI.pst_bed = "<path d=\"M3 19V7M21 19v-6a3 3 0 0 0-3-3h-8v5M3 13h18\"/><circle cx=\"6.5\" cy=\"10.5\" r=\"1.5\"/>";
  MI.pst_wood = "<rect x=\"3\" y=\"7\" width=\"18\" height=\"10\" rx=\"5\"/><path d=\"M8 12h4M14 10.5h2M14 13.5h1\"/>";
  MI.pst_mouse = "<path d=\"M3 17c0-4.4 3.1-8 7-8s7 3.6 7 8z\"/><circle cx=\"15.5\" cy=\"8.5\" r=\"2\"/><path d=\"M17 17c2.5 0 4 1 4 3\"/><path d=\"M7.5 13h.01\"/>";
  MI.pst_bird = "<path d=\"M16 5.5h.01\"/><path d=\"M19 7l2 .5-2 1\"/><path d=\"M19 7.5c0 5-3.5 9-9 9H4l3-3\"/><path d=\"M19 7.5a3 3 0 0 0-6 0v2L7 13.5\"/>";
  MI.pst_spray = "<path d=\"M8 10h7v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z\"/><path d=\"M9.5 10V6.5h4V10M13.5 6.5h3l2 2\"/><path d=\"M19 3h.01M21.5 5h.01M21.5 1.5h.01\"/>";
  MI.pst_doc = "<path d=\"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z\"/><path d=\"M14 3v6h6M8 13h8M8 17h5\"/>";
  const PST = "services/pest-control";
  const pstCol = (icon, title, list) => `
            <div class="mm-col">
              <button type="button" class="mm-head" aria-expanded="false">${mi(icon)}<span>${title}</span><i aria-hidden="true">⌄</i></button>
              <div class="mm-list">${list.map(([h, t, ic]) => `<a href="/${PST}${h}">${mi(ic)}<span>${t}</span></a>`).join("")}</div>
            </div>`;
  const pstMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-pest">
          <a href="/${PST}" class="dd-top${page === "pest" ? " active" : ""}"${here === `/${PST}` ? ' aria-current="page"' : ""}>مكافحة الحشرات والتعقيم</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="pst-mega" aria-label="قائمة مكافحة الحشرات والتعقيم"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-2" id="pst-mega">${pstCol("pst_bug", "حسب الحشرة", [["/cockroaches", "مكافحة الصراصير", "pst_bug"], ["/bed-bugs", "مكافحة بق الفراش", "pst_bed"], ["/termites", "النمل الأبيض ورش الدفان", "pst_wood"], ["/rodents-reptiles", "مكافحة القوارض والزواحف", "pst_mouse"], ["/pigeon-control", "تركيب طارد الحمام", "pst_bird"]])}${pstCol("pst_spray", "خدمات المكافحة والتعقيم", [["/disinfection", "تعقيم المنازل والمنشآت", "pst_spray"], ["/contracts", "عقود مكافحة الحشرات", "pst_doc"]])}
            <a class="mm-cta" href="/${PST}#request"><span><b>اطلب معاينة مكافحة</b><small>نحدد نوع الحشرة ومصدرها قبل المعالجة</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة الترميمات (الرياض فقط): صفحات القسم، وأقسام جوه الصفحة الرئيسية للترميم */
  const renMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-ren">
          <a href="/services/renovation" class="dd-top${page === "renovation" ? " active" : ""}"${here === "/services/renovation" ? ' aria-current="page"' : ""}>ترميمات</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="ren-mega" aria-label="قائمة الترميمات"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-2" id="ren-mega">
            <div class="mm-col">
              <button type="button" class="mm-head" aria-expanded="false"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg><span>الترميم حسب المكان</span><i aria-hidden="true">⌄</i></button>
              <div class="mm-list"><a href="/services/renovation/villas"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg><span>ترميم الفلل</span></a><a href="/services/renovation/buildings"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"/></svg><span>ترميم العمائر والمباني</span></a><a href="/services/renovation/bathrooms"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V9a5 5 0 0 1 10 0"/><path d="M11 9h8"/><path d="M13 13v1M16 13v1M19 13v1M14.5 16.5v1M17.5 16.5v1"/></svg><span>ترميم الحمامات</span></a></div>
            </div>
            <div class="mm-col">
              <button type="button" class="mm-head" aria-expanded="false"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg><span>أعمال ضمن الترميم</span><i aria-hidden="true">⌄</i></button>
              <div class="mm-list"><a href="/services/renovation#electrical-plumbing"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2v6M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/></svg><span>الكهرباء والسباكة</span></a><a href="/services/renovation#dampness"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c-3.5 4.6-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.4-6-11z"/></svg><span>الرطوبة والعزل</span></a><a href="/services/renovation#walls-paint"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="15" height="6" rx="1.5"/><path d="M18 6h3v5h-9v3"/><rect x="10.5" y="14" width="3" height="7" rx="1"/></svg><span>الجدران والدهانات</span></a><a href="/services/renovation#kitchens"><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11h18v3H3z"/><path d="M5 14v7h14v-7M12 14v7"/><path d="M15 11V6a2 2 0 0 1 4 0"/></svg><span>المطابخ والشقق</span></a></div>
            </div>
            <a class="mm-cta" href="/services/renovation#request"><span><b>اطلب معاينة ترميم</b><small>خدمة الترميم متاحة في الرياض فقط</small></span><svg class="mi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5c-4 5.2-7 9-7 12.3a7 7 0 0 0 14 0c0-3.3-3-7.1-7-12.3z"/><path d="m9 14.5 2.2 2.2 4-4"/></svg></a>
          </div>
        </div>`;

  /* قائمة نقل العفش: صفحة واحدة، والروابط لأقسام جوه الصفحة */
  MI.mov_truck = "<path d=\"M2 6h11v10H2z\"/><path d=\"M13 9h4l4 4v3h-8z\"/><circle cx=\"6\" cy=\"18\" r=\"2\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/>";
  MI.mov_home = "<path d=\"M3 11 12 4l9 7\"/><path d=\"M5 10v10h14V10\"/><path d=\"M10 20v-5h4v5\"/>";
  MI.mov_office = "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"1\"/><path d=\"M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2\"/>";
  MI.mov_route = "<circle cx=\"6\" cy=\"19\" r=\"2\"/><circle cx=\"18\" cy=\"5\" r=\"2\"/><path d=\"M8 19h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16\"/>";
  MI.mov_box = "<path d=\"M21 8 12 3 3 8v8l9 5 9-5z\"/><path d=\"M3 8l9 5 9-5M12 13v8\"/>";
  MI.mov_tools = "<path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z\"/>";
  MI.mov_lift = "<path d=\"M4 21 15 4\"/><path d=\"M7 21 18 4\"/><path d=\"M5.5 16.5h3M8.5 12h3M11 8h3\"/><rect x=\"15\" y=\"2\" width=\"7\" height=\"4\" rx=\"1\"/>";
  const MOV = "services/furniture-moving";
  const movCol = (icon, title, list) => `
            <div class="mm-col">
              <button type="button" class="mm-head" aria-expanded="false">${mi(icon)}<span>${title}</span><i aria-hidden="true">⌄</i></button>
              <div class="mm-list">${list.map(([h, t, ic]) => `<a href="/${MOV}${h}">${mi(ic)}<span>${t}</span></a>`).join("")}</div>
            </div>`;
  const movMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-mov">
          <a href="/${MOV}" class="dd-top${page === "moving" ? " active" : ""}"${here === `/${MOV}` ? ' aria-current="page"' : ""}>نقل العفش</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="mov-mega" aria-label="قائمة نقل العفش"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-2" id="mov-mega">${movCol("mov_truck", "خدمات النقل", [["#homes", "نقل عفش الشقق والفلل", "mov_home"], ["#office-moving", "نقل المكاتب والشركات", "mov_office"], ["#between-cities", "نقل العفش بين المدن", "mov_route"]])}${movCol("mov_box", "التجهيز والرفع", [["#packing", "تغليف الأثاث", "mov_box"], ["#assembly", "فك وتركيب الأثاث والمكيفات", "mov_tools"], ["#crane", "ونش رفع الأثاث", "mov_lift"]])}
            <a class="mm-cta" href="/${MOV}#request"><span><b>اطلب نقل عفش</b><small>أرسل تفاصيل العفش وموقع الاستلام والتسليم</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة الدهانات: صفحات القسم، وصفحة الإيبوكسي المشتركة مع العزل */
  MI.pnt_roller = "<rect x=\"3\" y=\"3\" width=\"15\" height=\"6\" rx=\"1.5\"/><path d=\"M18 6h3v5h-9v3\"/><rect x=\"10.5\" y=\"14\" width=\"3\" height=\"7\" rx=\"1\"/>";
  MI.pnt_room = "<path d=\"M3 11 12 4l9 7\"/><path d=\"M5 10v10h14V10\"/><path d=\"M10 20v-5h4v5\"/>";
  MI.pnt_facade = "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"1\"/><path d=\"M8 7h2M14 7h2M8 11h2M14 11h2M10 21v-5h4v5\"/>";
  MI.pnt_floor = "<path d=\"m12 4 9 5-9 5-9-5z\"/><path d=\"m3 14 9 5 9-5\"/>";
  MI.pnt_deco = "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"1.5\"/><path d=\"M3 9c4 0 4 4 8 4s5-5 10-4M6 21c1-4 5-3 7-5\"/>";
  MI.pnt_drop = "<path d=\"M12 2.5c-4 5.2-7 9-7 12.3a7 7 0 0 0 14 0c0-3.3-3-7.1-7-12.3z\"/><path d=\"M9 15.5a3 3 0 0 0 3 2.5\"/>";
  MI.pnt_office = "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"1.5\"/><path d=\"M9 7V4h6v3M3 12h18\"/>";
  const PNT = "services/painting";
  const pntCol = (icon, title, list) => `
            <div class="mm-col">
              <button type="button" class="mm-head" aria-expanded="false">${mi(icon)}<span>${title}</span><i aria-hidden="true">⌄</i></button>
              <div class="mm-list">${list.map(([h, t, ic]) => `<a href="${h}"${here === h && h.startsWith("/" + PNT) ? ' class="active" aria-current="page"' : ""}>${mi(ic)}<span>${t}</span></a>`).join("")}</div>
            </div>`;
  const pntMenu = LANG !== "ar" ? "" : `
        <div class="dd dd-mega dd-pnt">
          <a href="/${PNT}" class="dd-top${page === "painting" ? " active" : ""}"${here === `/${PNT}` ? ' aria-current="page"' : ""}>الدهانات</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="pnt-mega" aria-label="قائمة الدهانات"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-2" id="pnt-mega">${pntCol("pnt_roller", "خدمات الدهانات", [["/services/painting/interior", "الدهانات الداخلية", "pnt_room"], ["/services/painting/exterior-profile", "دهان الواجهات والبروفايل", "pnt_facade"], ["/services/insulation/epoxy", "إيبوكسي الأرضيات", "pnt_floor"]])}${pntCol("pnt_deco", "حسب الحالة", [["/services/painting/interior#decorative", "دهانات ديكورية وتأثير الرخام", "pnt_deco"], ["/services/painting/interior#damp", "معالجة تقشر الدهان والرطوبة", "pnt_drop"], ["/services/painting#offices", "دهان المكاتب والمنشآت", "pnt_office"]])}
            <a class="mm-cta" href="/${PNT}#request"><span><b>اطلب معاينة دهان</b><small>أرسل صور الجدران والمدينة والحي</small></span>${mi("check")}</a>
          </div>
        </div>`;

  /* قائمة «عن زينوفا»: من نحن ومشاريعنا والضمان والتواصل تحت قائمة واحدة، و«حسابي» أيقونة (العربي والإنجليزي) */
  MI.about = "<path d=\"M3 21h18\"/><path d=\"M5 21V7l7-4 7 4v14\"/><path d=\"M9 21v-5h6v5\"/><path d=\"M9 10h.01M15 10h.01\"/>";
  MI.projects = "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18\"/>";
  MI.warranty = "<path d=\"M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z\"/><path d=\"m9 12 2 2 4-4\"/>";
  MI.contact = "<path d=\"M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z\"/>";
  MI.articles = "<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5M9 13h6M9 17h6M9 9h2\"/>";
  MI.user = "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21a8 8 0 0 1 16 0\"/>";
  const aboutItems = [["about", `${ROOT}about`, T("من نحن", "About us")], ["projects", `${ROOT}projects`, T("مجالات أعمالنا", "Our work")], ...(LANG === "ar" ? [["articles", "/articles", "مقالات زينوفا"]] : []), ["warranty", `${ROOT}work-warranty`, T("ضمان الأعمال", "Work warranty")], ["contact", `${ROOT}contact`, T("تواصل معنا", "Contact us")]];
  const aboutMenu = `
        <div class="dd dd-mega dd-about">
          <a href="${ROOT}about" class="dd-top${aboutItems.some(([id]) => id === page) ? " active" : ""}">${T("عن زينوفا", "About Zainova")}</a>
          <button type="button" class="dd-btn" aria-expanded="false" aria-controls="about-mega" aria-label="${T("قائمة عن زينوفا", "About Zainova menu")}"><svg class="dd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="dd-menu mega mega-1" id="about-mega">
            <div class="mm-col">
              <div class="mm-list">${aboutItems.map(([id, href, t]) => `<a href="${href}"${id === page ? ' class="active" aria-current="page"' : ""}>${mi(id)}<span>${t}</span></a>`).join("")}</div>
            </div>
          </div>
        </div>`;
  const accountLink = `<a href="/account" class="account-link account-ico"${page === "account" || page === "admin" ? ' aria-current="page"' : ""} aria-label="${T("حسابي", "My account")}" title="${T("حسابي", "My account")}">${mi("user")}<span>${T("حسابي", "My account")}</span></a>`;

  const header = $("#site-header");
  const ccBtn = (cls) => `<button type="button" class="cc-btn ${cls}" aria-haspopup="dialog" aria-expanded="false" aria-label="${T("مفتاح الدولة: السعودية", "Country code: Saudi Arabia")} +966"><img src="/assets/img/flags/sa.webp" width="20" height="15" alt=""><span dir="ltr">+966</span><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button>`;
  if (header && !header.firstElementChild) header.innerHTML = `
    <svg class="art" viewBox="0 0 1440 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>${star("hs", 44, .13)}
        <linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="var(--primary)" stop-opacity="0"/><stop offset=".5" stop-color="var(--primary)"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/></linearGradient>
      </defs>
      <rect width="1440" height="80" fill="url(#hs)"/>
      <g fill="none" stroke-linecap="round">
        <path d="M-40 70 C 220 10, 420 90, 700 40 S 1150 0, 1480 50" stroke="var(--primary)" stroke-opacity=".32" stroke-width="18"/>
        <path d="M-40 20 C 260 70, 520 0, 820 55 S 1240 85, 1480 15" stroke="var(--accent)" stroke-opacity=".12" stroke-width="10"/>
        <path d="M200 80 C 380 40, 560 70, 760 30" stroke="var(--line)" stroke-opacity=".9" stroke-width="26"/>
        <path d="M980 0 C 1100 40, 1260 30, 1440 70" stroke="var(--primary)" stroke-opacity=".14" stroke-width="30"/>
      </g>
      <rect y="78" width="1440" height="2" fill="url(#hg)"/>
    </svg>
    <div class="container nav">
      ${logo}
      <a href="${langSwitchHref()}" class="lang-m" hreflang="${T("en", "ar")}" lang="${T("en", "ar")}" aria-label="${T("Switch to English", "التبديل إلى العربية")}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"></path></svg><span>${T("EN", "AR")}</span></a>${ccBtn("cc-m")}<button class="menu-toggle" aria-label="${T("القائمة", "Menu")}" aria-expanded="false">☰</button>
      <nav class="menu">
        ${nav.filter(([id]) => id !== "contact" && id !== "about" && id !== "projects").map(([id, href, t]) => `<a href="${href}"${id === page ? ' class="active" aria-current="page"' : ""}>${t}</a>` + (id === "home" ? leakMenu + insMenu + polMenu + plbMenu + mrbMenu + pntMenu + pstMenu + movMenu + elcMenu + renMenu + aboutMenu : "")).join("")}
        ${accountLink}
        <a href="${langSwitchHref()}" class="lang-switch" hreflang="${T("en", "ar")}" lang="${T("en", "ar")}">${T("English", "العربية")}</a>
        ${ccBtn("cc-d")}
        <a href="${ROOT}contact#quote" class="btn btn-sm">${T("طلب عرض سعر", "Request a quote")}</a>
      </nav>
    </div>`;

  const footer = $("#site-footer");
  if (footer && !footer.firstElementChild) footer.innerHTML = `
    <svg class="footer-horizon" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 70 C 180 20, 330 110, 520 60 S 860 0, 1040 50 S 1320 100, 1440 40 V140 H0Z" fill="var(--primary)" fill-opacity=".55"/>
      <path d="M0 95 C 220 45, 420 125, 640 80 S 1000 30, 1200 85 S 1380 100, 1440 70 V140 H0Z" fill="var(--line)"/>
      <path d="M0 120 C 260 85, 480 135, 760 105 S 1180 80, 1440 110 V140 H0Z" fill="var(--deep)"/>
    </svg>
    <div class="footer-body">
      <svg class="art" aria-hidden="true"><defs>${star("fs", 64, .07)}</defs><rect width="100%" height="100%" fill="url(#fs)"/></svg>
      <svg class="footer-ornament" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="var(--primary)" stroke-opacity=".22" stroke-width="1.2">
        <rect x="40" y="40" width="120" height="120"/><rect x="40" y="40" width="120" height="120" transform="rotate(45 100 100)"/>
        <rect x="60" y="60" width="80" height="80"/><rect x="60" y="60" width="80" height="80" transform="rotate(45 100 100)"/>
        <circle cx="100" cy="100" r="22"/><circle cx="100" cy="100" r="88"/></g></svg>
      <div class="container footer-grid">
        <div>
          ${logo.replace('class="logo"', 'class="logo light"')}
          <p>${T("شريك المنشآت في أعمال الصيانة والتشطيبات: تسربات المياه، الكهرباء، الدهانات والمزيد.", "The maintenance and fit-out partner for businesses: water leaks, electrical works, painting and more.")}</p>
          <a href="${ROOT}contact#quote" class="btn btn-sm">${T("طلب عرض سعر", "Request a quote")}</a>
        </div>
        <div>
          <h2 class="fh">${T("روابط", "Links")}</h2>
          ${nav.map(([, href, t]) => `<a href="${href}">${t}</a>`).join("")}
        </div>
        ${LANG === "ar" ? `<div>
          <h2 class="fh">أقسامنا</h2>
          <a href="/${LEAK}">كشف تسربات المياه</a>
          <a href="/${INS}">خدمات العزل</a>
          <a href="/services/pools">خدمات المسابح</a>
          <a href="/${PLB}">السباكة الصحية</a>
          <a href="/${MRB}">تركيب الرخام والسيراميك</a>
          <a href="/services/renovation">ترميم المنازل والمباني</a>
          <a href="/services/painting">الدهانات</a>
          <a href="/services/electrical">أعمال الكهرباء</a>
          <a href="/services/pest-control">مكافحة الحشرات والتعقيم</a>
          <a href="/services/furniture-moving">نقل العفش والأثاث</a>
          <a href="/#service-areas">مناطق تقديم خدماتنا</a>
        </div>` : ""}
        <div>
          <h2 class="fh">${T("تواصل", "Contact")}</h2>
          <a href="tel:${SITE.phone}" dir="ltr">${SITE.phoneDisplay}</a>
          <a href="mailto:${SITE.email}">${SITE.email}</a>
          <span>${SITE.city}</span>
          <span class="muted-light">${SITE.hours}</span>
          <a href="${ROOT}track">${T("متابعة مشروعك", "Track your project")}</a>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© <span data-year>${new Date().getFullYear()}</span> ${SITE.name}. ${T("جميع الحقوق محفوظة، ويُمنع نسخ محتوى الموقع أو صوره أو فيديوهاته أو إعادة نشرها دون إذن كتابي من زينوفا.", "All rights reserved.")}</span>
        <span>${SITE.cr ? `${T("س.ت", "CR")}: ${SITE.cr} · ` : ""}${SITE.vat ? `${T("الرقم الضريبي", "VAT")}: ${SITE.vat} · ` : ""}<a href="${ROOT}privacy">${T("سياسة الخصوصية", "Privacy policy")}</a></span>
      </div>
    </div>`;

  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* رابط تخطي للمحتوى (للكيبورد) */
  const firstMain = document.querySelector("main") || document.querySelector(".hero, .page-banner, .city-hero, .leak-hero");
  if (firstMain) { firstMain.id = firstMain.id || "main"; document.body.insertAdjacentHTML("afterbegin", `<a class="skip-link" href="${location.pathname}#${firstMain.id}">${T("تخطي إلى المحتوى", "Skip to content")}</a>`); }

  /* شريط الأكشن الثابت على الموبايل */
  const ic = (n) => (typeof ICONS !== "undefined" ? ICONS.svg(n) : "");
  document.body.insertAdjacentHTML("beforeend", `
    <nav class="mobile-bar" aria-label="${T("تواصل سريع", "Quick contact")}">
      <a href="tel:${SITE.phone}" class="mb-call">${ic("phone")}${T("اتصال", "Call")}</a>
      <a href="${wa(T("مرحبًا، أرغب في التواصل بخصوص خدمات الصيانة والتشطيبات لمنشأتنا.", "Hello, I would like to discuss maintenance and fit-out services for our facility."))}" target="_blank" rel="noopener" class="mb-wa">${ic("chat")}${T("واتساب", "WhatsApp")}</a>
      <a href="${ROOT}contact#quote" class="mb-quote">${ic("calendar")}${T("احجز معاينة", "Book a visit")}</a>
    </nav>`);

  document.body.insertAdjacentHTML("beforeend", `
    <a class="wa-float" href="${wa(T("مرحبًا، أرغب في التواصل بخصوص خدمات الصيانة والتشطيبات لمنشأتنا.", "Hello, I would like to discuss maintenance and fit-out services for our facility."))}" target="_blank" rel="noopener" aria-label="${T("تواصل عبر واتساب", "Chat on WhatsApp")}">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3z"/></svg>
      <span>${T("تواصل واتساب", "WhatsApp us")}</span>
    </a>`);

  const menu = $(".menu"), toggle = $(".menu-toggle");
  if (toggle) toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  /* الضغط في أي مكان برّه القائمة بيقفلها.
     pointerdown كمان علشان Safari على الآيفون مش بيبعت click لما اللمس يكون على مساحة فاضية */
  const closeOutside = (e) => {
    if (!menu || !menu.classList.contains("open") || menu.contains(e.target) || (toggle && toggle.contains(e.target))) return;
    menu.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  };
  document.addEventListener("click", closeOutside);
  document.addEventListener("pointerdown", closeOutside);
  /* عناوين المجموعات جوه القائمة ثابتة مفتوحة (الخدمات كلها ظاهرة ورا بعض) */
  document.querySelectorAll(".mm-head").forEach((h) => h.removeAttribute("aria-expanded"));
  document.querySelectorAll(".dd-btn, .dd-label").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    /* فتح قائمة يقفل أي قائمة تانية مفتوحة (التسربات / العزل) */
    document.querySelectorAll(".dd.open").forEach((d) => { if (!d.contains(b)) { d.classList.remove("open"); d.querySelector("button").setAttribute("aria-expanded", "false"); } });
    const open = b.parentElement.classList.toggle("open");
    b.setAttribute("aria-expanded", open);
  }));
  /* قائمة الموبايل: السطر كله (اسم القسم والسهم والمسافة بينهم) بيفتح ويقفل خدمات القسم،
     وأول سطر جوه الخدمات رابط لصفحة القسم نفسها (نفس الرابط الحالي). الكمبيوتر زي ما هو */
  const mobileMenu = window.matchMedia("(max-width: 900px)");
  document.querySelectorAll(".site-header .dd-mega").forEach((dd) => {
    const top = dd.querySelector(":scope > .dd-top"), btn = dd.querySelector(":scope > .dd-btn"), list = dd.querySelector(":scope > .mega");
    if (!top || !btn || !list) return;
    const en = document.documentElement.lang === "en";
    /* «عن زينوفا» مش محتاجة سطر «صفحة …» لأن «من نحن» أول بند فيها */
    if (!dd.classList.contains("dd-about")) list.insertAdjacentHTML("afterbegin", `<a class="mm-all mm-section" href="${top.getAttribute("href")}"><span>${en ? top.textContent.trim() + " page" : "صفحة " + top.textContent.trim()}</span><span aria-hidden="true">${en ? "→" : "←"}</span></a>`);
    dd.addEventListener("click", (e) => {
      if (!mobileMenu.matches || list.contains(e.target) || btn.contains(e.target)) return;
      e.preventDefault();
      btn.click();
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dd")) document.querySelectorAll(".dd.open").forEach((d) => { d.classList.remove("open"); d.querySelector("button").setAttribute("aria-expanded", "false"); });
  });
  /* قائمة الموبايل الزجاجية: عدد خدمات كل قسم جنب السهم (رقم من CSS مش نص في الصفحة، فمش بيأثر على الأرشفة)،
     وزرار Esc بيقفلها */
  document.querySelectorAll(".site-header .dd-mega").forEach((dd) => {
    const btn = dd.querySelector(":scope > .dd-btn"), list = dd.querySelector(":scope > .mega");
    if (!btn || !list || dd.querySelector(":scope > .mm-count")) return;
    const n = list.querySelectorAll("a:not(.mm-all):not(.mm-cta)").length;
    if (n) btn.insertAdjacentHTML("beforebegin", `<span class="mm-count" data-n="${n}" aria-hidden="true"></span>`);
  });
  if (menu) {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !menu.classList.contains("open") || !mobileMenu.matches) return;
      menu.classList.remove("open");
      if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
    });
  }

  /* عناصر بتتملي من البيانات */
  document.querySelectorAll("[data-site]").forEach((el) => {
    const k = el.dataset.site;
    if (k === "phone") { el.href = `tel:${SITE.phone}`; el.textContent = SITE.phoneDisplay; el.dir = "ltr"; }
    else if (k === "email") { el.href = `mailto:${SITE.email}`; el.textContent = SITE.email; }
    else if (k === "whatsapp") { el.href = wa(T("مرحبًا، أرغب في طلب عرض سعر لمنشأتنا.", "Hello, I would like to request a quote for our facility.")); }
    else if (k === "profile") { el.href = asset(SITE.profilePdf) || wa(T("مرحبًا، نرجو إرسال ملف تعريف الشركة (Company Profile).", "Hello, please send us your company profile.")); if (!SITE.profilePdf) el.target = "_blank"; }
    else el.textContent = SITE[k];
  });

  /* المحتوى المكتوب جاهز في الـ HTML (prerender) مش بيترسم تاني */
  const fill = (id, html) => { const el = document.getElementById(id); if (el && !el.firstElementChild) el.innerHTML = html; };

  fill("stats", STATS.map((s) => `<li><strong>${s.value}</strong><span>${s.label}</span></li>`).join(""));

  /* صور متجاوبة: unsplash بمقاسات متعددة، والصور المحلية من srcset في البيانات */
  const imgSet = (p, sizes) => {
    const src = asset(p.img || "");
    let set = p.srcset ? p.srcset.split(",").map((x) => asset(x.trim())).join(", ") : "";
    if (!set && /images\.unsplash\.com/.test(src)) set = [400, 600, 800, 1000].map((w) => src.replace(/([?&])w=\d+/, "$1w=" + w) + " " + w + "w").join(", ");
    return `src="${src}"${set ? ` srcset="${set}" sizes="${sizes}"` : ""} width="800" height="533"`;
  };
  const serviceCard = (s) => `
    <article class="card service">
      <div class="ico">${s.icon}</div>
      <h3>${s.title}</h3>
      <p>${s.short}</p>
      ${SECTION_PAGES[s.id] && LANG !== "en"
        ? `<a class="more" href="${SECTION_PAGES[s.id]}">التفاصيل ←</a>`
        : `<a class="more" href="${ROOT}contact?service=${s.id}#quote">${T("اطلب عرض سعر ←", "Get a quote →")}</a>`}
    </article>`;
  /* الخدمات اللي ليها قسم كامل بتودي لصفحته، والباقي لنموذج طلب عرض السعر.
     صفحات الأقسام عربي بس، فالنسخة الإنجليزي بتودي لطلب عرض السعر بدل ما توديه لصفحة عربي */
  const SECTION_PAGES = { leaks: "/services/water-leak-detection", insulation: "/services/insulation", pools: "/services/pools", pest: "/services/pest-control", moving: "/services/furniture-moving", plumbing: "/services/plumbing", painting: "/services/painting", electrical: "/services/electrical", renovation: "/services/renovation" };
  fill("services-grid", SERVICES.map(serviceCard).join(""));

  fill("services-full", SERVICES.map((s, i) => `
    <article class="service-row${i % 2 ? " flip" : ""}" id="${s.id}">
      <img ${imgSet(s, "(max-width: 900px) 92vw, 540px")} data-fallback="${asset(s.fallback || "")}" alt="${esc(s.title)}" ${i ? 'loading="lazy" ' : ""}decoding="async">
      <div>
        <h2>${s.icon} ${s.title}</h2>
        <p>${s.short}</p>
        <ul class="checks">${s.points.map((p) => `<li>${p}</li>`).join("")}</ul>
        <a class="btn" href="${ROOT}contact?service=${s.id}#quote">${T("اطلب عرض سعر لهذه الخدمة", "Request a quote for this service")}</a>
        ${s.hub && LANG !== "en" ? `<a class="btn btn-ghost" href="/${s.hub}">كل خدمات ${s.title} ←</a>` : ""}
      </div>
    </article>`).join(""));

  const catName = (id) => (SERVICES.find((s) => s.id === id) || {}).title || "";
  const projectCard = (p) => `
    <article class="card project" data-cat="${p.category}">
      <figure><img ${imgSet(p, "(max-width: 760px) 84vw, (max-width: 1100px) 45vw, 360px")} data-fallback="${asset(p.fallback || "")}" alt="${esc(p.title)}" loading="lazy" decoding="async"><figcaption>${T("صورة توضيحية", "Illustrative image")}</figcaption></figure>
      <div class="project-body">
        <span class="tag">${catName(p.category)}</span>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <dl class="meta"><div><dt>${T("نوع العميل", "Client type")}</dt><dd>${p.client}</dd></div><div><dt>${T("القطاع", "Sector")}</dt><dd>${p.sector}</dd></div><div><dt>${T("المدينة", "City")}</dt><dd>${p.location}</dd></div></dl>
      </div>
    </article>`;
  /* صور المشاريع اللي بيرسمها الـ JS تحت أول شاشة: بتتحمل لما الزائر يقرب منها بالتمرير
     (قبلها بحوالي 200px)، عشان ما تزاحمش صورة الهيرو على الشبكة وتأخر الـ LCP */
  const later = (html) => html.replace(/ (src|srcset)="/g, ' data-$1="');
  const show = (img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
    img.removeAttribute("data-srcset");
  };
  const loadLater = () => {
    const imgs = document.querySelectorAll("img[data-src]");
    if (!("IntersectionObserver" in window)) return imgs.forEach(show);
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { io.unobserve(e.target); show(e.target); }
    }), { rootMargin: "200px" });
    imgs.forEach((img) => io.observe(img));
  };
  if (document.readyState === "complete") setTimeout(loadLater);
  else addEventListener("load", () => setTimeout(loadLater), { once: true });

  const featured = document.getElementById("projects-featured");
  if (featured) featured.innerHTML = later(PROJECTS.slice(0, 3).map(projectCard).join(""));

  const related = document.getElementById("projects-related");
  if (related) {
    const cat = related.dataset.cat;
    const list = PROJECTS.filter((p) => p.category === cat);
    related.innerHTML = later((list.length ? list : PROJECTS).slice(0, 3).map(projectCard).join(""));
  }

  const cityLinks = document.getElementById("city-links");
  if (cityLinks && typeof CITY_PAGES !== "undefined") {
    cityLinks.innerHTML = CITY_PAGES.map((c) => `<a class="city-link" href="${c.href}"><strong>${c.service}</strong><span>في ${c.city}</span></a>`).join("");
  }

  const all = document.getElementById("projects-all");
  if (all) {
    if (!all.firstElementChild) all.innerHTML = PROJECTS.map(projectCard).join("");
    const cats = [...new Set(PROJECTS.map((p) => p.category))];
    fill("project-filters", `<button class="chip active" data-f="all">${T("الكل", "All")}</button>` +
      cats.map((c) => `<button class="chip" data-f="${c}">${catName(c)}</button>`).join(""));
    document.getElementById("project-filters").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === b));
      all.querySelectorAll(".project").forEach((card) => {
        card.hidden = b.dataset.f !== "all" && card.dataset.cat !== b.dataset.f;
      });
    });
  }

  fill("sectors", SECTORS.map((s) => `<li>${s}</li>`).join(""));
  fill("clients", CLIENTS.map((c) => c.logo
    ? `<div class="logo-box"><img src="${asset(c.logo)}" alt="${esc(c.name)}"></div>`
    : `<div class="logo-box">${c.name}</div>`).join(""));
  fill("faq", FAQ.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join(""));

  /* فورم طلب عرض السعر: بيتبعت كرسالة واتساب جاهزة */
  const form = document.getElementById("quote-form");
  if (form) {
    const sel = form.querySelector("[name=service]");
    sel.innerHTML += SERVICES.map((s) => `<option value="${s.id}">${s.title}</option>`).join("") + `<option value="contract">${T("عقد صيانة سنوي شامل", "Comprehensive annual maintenance contract")}</option>`;
    const pre = new URLSearchParams(location.search).get("service");
    if (pre) sel.value = pre;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const svc = sel.options[sel.selectedIndex].text;
      const msg = [
        T("طلب عرض سعر من الموقع", "Quote request from the website"),
        `${T("الشركة", "Company")}: ${d.company}`,
        `${T("اسم المسؤول", "Contact person")}: ${d.name}${d.role ? " (" + d.role + ")" : ""}`,
        `${T("الجوال", "Mobile")}: ${d.phone}`,
        d.email && `${T("البريد", "Email")}: ${d.email}`,
        `${T("المدينة", "City")}: ${d.city}`,
        `${T("نوع المنشأة", "Facility type")}: ${d.sector}`,
        `${T("الخدمة", "Service")}: ${svc}`,
        `${T("نوع التعاقد", "Contract type")}: ${d.type}`,
        d.details && `${T("التفاصيل", "Details")}: ${d.details}`
      ].filter(Boolean).join("\n");
      window.open(wa(msg), "_blank");
      saveRequest("quote", d, msg.split("\n"));
    });
  }

  /* PWA: تسجيل الـ service worker (بيشتغل على https أو localhost بس) */
  if ("serviceWorker" in navigator && /^https:|^http:\/\/localhost/.test(location.href)) {
    window.addEventListener("load", () => navigator.serviceWorker.register(BASE + "sw.js").catch(() => {}));
  }
})();
/* القوائم الكبيرة (التسربات والعزل): Escape يقفلها ويرجع التركيز للزرار */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const d = document.querySelector(".dd-mega.open, .dd-mega:focus-within, .dd-mega:hover");
  if (!d) return;
  d.classList.remove("open"); d.classList.add("esc");
  const b = d.querySelector(".dd-btn"); if (b) { b.setAttribute("aria-expanded", "false"); b.focus(); }
});
const unEsc = (keep) => document.querySelectorAll(".dd-mega.esc").forEach((d) => { if (keep(d)) d.classList.remove("esc"); });
document.addEventListener("mouseover", (e) => unEsc((d) => !d.contains(e.target)));
document.addEventListener("focusin", (e) => unEsc((d) => !d.contains(e.target)));
document.addEventListener("click", (e) => { if (e.target.closest(".dd-btn")) unEsc(() => true); }, true);
/* الحركات الزخرفية المستمرة بتبدأ بعد أول تفاعل أو بعد 7 ثواني، علشان أول ظهور للصفحة يبقى ثابت وسريع */
(function () {
  var d = document.documentElement, ev = ["pointerdown", "keydown", "touchstart", "scroll", "pointermove"];
  var on = function () { d.classList.add("motion-on"); ev.forEach(function (e) { removeEventListener(e, on); }); };
  ev.forEach(function (e) { addEventListener(e, on, { passive: true }); });
  setTimeout(on, 7000);
})();
/* زرار الدولة جنب اللغة: بيحفظ مفتاح الاتصال على جهاز الزائر ويستخدمه في خانات الجوال.
   مالوش علاقة بمناطق الخدمة (الخدمة داخل السعودية بس). الأعلام بتتحمّل لما القايمة تتفتح */
(function () {
  const btns = [...document.querySelectorAll(".cc-btn")];
  if (!btns.length) return;
  /* دول مجلس التعاون الخليجي بس. أي دولة تانية محفوظة من قبل كده عند الزائر بترجع للسعودية */
  const LIST = [
    ["sa", "966", "السعودية", "Saudi Arabia"], ["ae", "971", "الإمارات", "United Arab Emirates"], ["kw", "965", "الكويت", "Kuwait"],
    ["qa", "974", "قطر", "Qatar"], ["bh", "973", "البحرين", "Bahrain"], ["om", "968", "عُمان", "Oman"]
  ];
  const KEY = "zn-country", PHONE = "input[type=tel][name=phone]";
  const flag = (c) => `/assets/img/flags/${c}.webp`, name = (c) => T(c[2], c[3]);
  let cur = LIST[0], pop = null, opener = null;
  try { cur = LIST.find((c) => c[0] === localStorage.getItem(KEY)) || cur; } catch (e) { /* التخزين مقفول: السعودية */ }

  /* رقم محلي + دولة غير السعودية = رقم دولي ظاهر في الخانة. أرقام السعودية بتفضل زي ما الزائر كتبها */
  const fixPhone = (el) => {
    if (cur[0] === "sa") return;
    const v = el.value.replace(/[\s().-]/g, "");
    if (!/^\d{6,14}$/.test(v)) return;
    if (v.startsWith("00")) el.value = "+" + v.slice(2);
    else if (v.startsWith(cur[1]) && v.length >= cur[1].length + 7) el.value = "+" + v;
    else el.value = "+" + cur[1] + v.replace(/^0/, "");
  };
  const hint = (el) => {
    if (el.dataset.ph === undefined) el.dataset.ph = el.placeholder;
    el.placeholder = cur[0] === "sa" ? el.dataset.ph : `+${cur[1]} xxxxxxxx`;
  };
  const show = () => {
    btns.forEach((b) => {
      const img = b.querySelector("img");
      if (img.getAttribute("src") !== flag(cur[0])) img.src = flag(cur[0]);
      b.querySelector("span").textContent = "+" + cur[1];
      b.setAttribute("aria-label", `${T("مفتاح الدولة", "Country code")}: ${name(cur)} +${cur[1]}`);
    });
    document.querySelectorAll(PHONE).forEach(hint);
  };
  const close = (focus) => {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    btns.forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (focus && opener) opener.focus();
  };
  const open = (b) => {
    if (!pop) {
      pop = document.createElement("div");
      pop.className = "cc-pop"; pop.hidden = true;
      pop.setAttribute("role", "dialog"); pop.setAttribute("aria-labelledby", "cc-title");
      pop.innerHTML = `<p class="cc-title" id="cc-title">${T("مفتاح الدولة لرقم جوالك", "Your mobile country code")}</p>
        <p class="cc-note">${T("خدماتنا داخل السعودية", "We work inside Saudi Arabia")}</p>
        <ul>${LIST.map((c) => `<li><button type="button" data-cc="${c[0]}"><img src="${flag(c[0])}" width="20" height="15" alt=""><span>${name(c)}</span><b dir="ltr">+${c[1]}</b></button></li>`).join("")}</ul>`;
      pop.addEventListener("click", (e) => {
        const o = e.target.closest("[data-cc]");
        if (!o) return;
        cur = LIST.find((c) => c[0] === o.dataset.cc);
        try { localStorage.setItem(KEY, cur[0]); } catch (err) { /* الاختيار للصفحة دي بس */ }
        show();
        document.querySelectorAll(PHONE).forEach(fixPhone);
        close(true);
      });
      pop.addEventListener("keydown", (e) => {
        const all = [...pop.querySelectorAll("button")], i = all.indexOf(document.activeElement);
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (step) { e.preventDefault(); all[(i + step + all.length) % all.length].focus(); }
      });
      pop.addEventListener("focusout", (e) => { if (e.relatedTarget && !pop.contains(e.relatedTarget) && !btns.includes(e.relatedTarget)) close(); });
      document.querySelector(".site-header").append(pop);
    }
    opener = b;
    pop.querySelectorAll("[data-cc]").forEach((o) => o.setAttribute("aria-pressed", o.dataset.cc === cur[0]));
    pop.hidden = false;
    const r = b.getBoundingClientRect(), h = pop.parentElement.getBoundingClientRect(), w = pop.offsetWidth;
    pop.style.left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 12)) - h.left + "px";
    pop.style.top = r.bottom + 8 - h.top + "px";
    pop.style.maxHeight = Math.max(220, innerHeight - r.bottom - 90) + "px";
    b.setAttribute("aria-expanded", "true");
    pop.querySelector("[aria-pressed=true]").focus();
  };
  btns.forEach((b) => b.addEventListener("click", () => (pop && !pop.hidden ? close() : open(b))));
  document.addEventListener("pointerdown", (e) => { if (pop && !pop.contains(e.target) && !e.target.closest(".cc-btn")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });
  window.addEventListener("resize", () => close());
  document.addEventListener("focusin", (e) => { if (e.target.matches(PHONE)) hint(e.target); });
  document.addEventListener("change", (e) => { if (e.target.matches(PHONE)) fixPhone(e.target); });
  show();
})();
/* قايمة التواصل في كروت المقالات (details): واحدة بس مفتوحة، وبتتقفل بالضغط براها أو Esc أو بعد الاختيار */
(function () {
  const OPEN = "details.art-cta[open]";
  if (!document.querySelector(".art-cta")) return;
  const closeAll = (keep) => document.querySelectorAll(OPEN).forEach((d) => { if (d !== keep) d.open = false; });
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (!d.matches || !d.matches(OPEN)) return;
    closeAll(d);
    /* القايمة بتفتح لفوق: لو هتستخبى ورا الهيدر ننزّلها جوه الشاشة */
    const menu = d.querySelector(".art-cta-menu"), h = document.querySelector(".site-header");
    const fit = () => { if (d.open && menu.getBoundingClientRect().top < (h ? Math.max(0, h.getBoundingClientRect().bottom) : 0)) menu.scrollIntoView({ block: "center" }); };
    fit();
    setTimeout(fit, 450); /* لو الصفحة كانت لسه بتتحرك وقت الفتح */
  }, true);
  document.addEventListener("click", (e) => closeAll(e.target.closest(".art-cta-menu a") ? null : e.target.closest(".art-cta")));
  document.addEventListener("keydown", (e) => {
    const d = e.key === "Escape" && document.querySelector(OPEN);
    if (!d) return;
    const inside = d.contains(document.activeElement);
    d.open = false;
    if (inside) d.querySelector("summary").focus();
  });
})();
/* GA4: زيارات الصفحات + أحداث المقالات (docs/ARTICLE-SEO-STANDARD.md بند 20).
   - على الموقع الحقيقي بس، ومش بيشتغل في صفحات الحساب والإدارة والتتبع.
   - مفيش أي بيانات عملاء ولا روابط فيها رموز خاصة بتتبعت.
   - ملف جوجل بيتحمّل بعد أول تفاعل أو بعد 4 ثواني من اكتمال الصفحة، علشان السرعة */
(function () {
  const GA_ID = "G-KGBRGFSPFH";
  if (!GA_ID || !/^(www\.)?azzain\.co$/.test(location.hostname) || /^(account|admin|track)$/.test(document.body.dataset.page || "")) return;
  /* رابط فيه رمز خاص (زي /?review=) = مفيش تتبع في الصفحة دي ولا في اللي بعدها مباشرة: ملف جوجل بيبعت الرابط كامل
     وعنوان الصفحة السابقة أول ما يتحمّل، ومش بيلتزم بـ page_location اللي بنحدده (اتأكدنا على الموقع 2026-12-24) */
  const secret = (u) => {
    try {
      const x = new URL(u);
      return x.hostname === location.hostname && [...x.searchParams].some(([k, v]) => /^(review|token|setup|verify|code|key|t)$/i.test(k) || /[a-f0-9]{24}/i.test(v));
    } catch (e) { return false; }
  };
  if (secret(location.href) || secret(document.referrer)) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });

  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.append(s);
  };
  ["pointerdown", "keydown", "touchstart", "scroll"].forEach((e) => addEventListener(e, load, { once: true, passive: true }));
  if (document.readyState === "complete") setTimeout(load, 4000);
  else addEventListener("load", () => setTimeout(load, 4000), { once: true });

  /* ضغطة واحدة = حدث واحد */
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".art-card a[href], .art-ask a[href], .cta-band a[href]");
    if (!a) return;
    const path = location.pathname, card = a.closest(".art-card"), art = path.match(/^\/(?:en\/)?articles\/[\w-]+/);
    if (!card && !art) return;
    const href = a.getAttribute("href");
    const name = href.startsWith("tel:") ? "article_phone_click" : /^https:\/\/wa\.me\//.test(href) ? "article_whatsapp_click" : card ? "article_read_more_click" : "";
    if (!name) return;
    const ask = document.querySelector(".art-ask");
    const title = card ? card.querySelector("h3").textContent : ask ? ask.dataset.title : document.querySelector("h1").textContent;
    gtag("event", name, {
      article_title: title.trim().slice(0, 100),
      article_path: card ? new URL(card.querySelector("h3 a").href).pathname : art[0],
      article_category: (card || ask || { dataset: {} }).dataset.cat || "",
      card_location: !card ? (a.closest(".art-ask") ? "article_intro" : "article_end")
        : /^\/(en\/?)?$/.test(path) ? "home" : /\/articles\/?$/.test(path) ? "archive"
        : /\/(riyadh|dammam|jeddah|makkah|qassim|taif|khobar|madinah)$/.test(path) ? "city" : "service"
    });
  });
})();
