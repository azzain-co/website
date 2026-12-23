/* =========================================================
   بيانات الموقع: عدّل هنا بس، والصفحات كلها هتتحدث لوحدها
   ========================================================= */
const SITE = {
  name: "زينوفا",
  phone: "+966501379697",          // رقم الاتصال
  phoneDisplay: "+966 50 137 9697",
  whatsapp: "966501379697",        // من غير + ومن غير مسافات
  email: "info@azzain.co",        // الإيميل الرسمي (Hostinger)
  city: "الرياض · الدمام · الخبر، المملكة العربية السعودية", // TODO: عنوان المقر الفعلي
  cr: "",                          // رقم السجل التجاري (فاضي = مش بيظهر)
  vat: "",                         // الرقم الضريبي (فاضي = مش بيظهر)
  hours: "على مدار الساعة، 7 أيام في الأسبوع",
  profilePdf: "",                  // TODO: مثلا "assets/docs/company-profile.pdf"
  introVideo: "",                  // TODO: فيديو تعريفي، مثلا "assets/media/intro.mp4" (القسم بيختفي لو فاضي)
  introPoster: "assets/img/hero.svg",
  heroPhoto: "/assets/img/home/hero-collage-1.webp?v=20261201a", // TODO: صورة الهيرو (فاضي = من غير صورة)
  /* خلفية الهيرو: صورة واحدة فيها 4 صور شغل (2×2)، أبيض وأسود لأنها بتظهر بـ luminosity. لو موجودة، بتظهر بدل heroPhoto.
     TODO: بدّلها بصور شغلكم الحقيقي (كشف تسربات، تنظيف، ...) في assets/img/hero/ */
  heroCollage: "/assets/img/home/hero-collage.webp?v=20261203a",
  heroCollageMobile: "/assets/img/home/hero-collage-mobile.webp?v=20261203a",
  googleReviewUrl: "",             // TODO: لينك "اكتب مراجعة" من Google Business Profile
  siteUrl: "https://azzain.co"     // الدومين النهائي (مستخدم في السيو والمشاركة)
};

/* ===== صور افتراضية (للأفكار بس) =====
   صور من Unsplash (ترخيص مجاني للاستخدام التجاري، بدون إلزام بذكر المصدر).
   بتتحمل من موقع Unsplash في متصفح الزائر. لو صورة ماتحملتش، الموقع بيعرض الصورة المؤقتة المحلية تلقائيًا.
   TODO: بدّلها بصور شغلكم الحقيقي: حط الصورة في assets/img وغيّر الرابط هنا لمسارها. */
const PHOTOS = {
  leaks: { src: "https://images.unsplash.com/photo-1569215736395-c72875f5679e?w=800&q=70&auto=format&fit=crop", credit: "Kaspars Eglitis", page: "https://unsplash.com/photos/grayscale-photography-of-water-pouring-from-a-pipe-Rf8OCRWVubE" },
  electrical: { src: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=800&q=70&auto=format&fit=crop", credit: "Markus Spiske", page: "https://unsplash.com/photos/electrical-switch-box-with-circuit-breakers-kK7uPfb2YWU" },
  painting: { src: "https://images.unsplash.com/photo-1688372199140-cade7ae820fe?w=800&q=70&auto=format&fit=crop", credit: "Ali Mkumbwa", page: "https://unsplash.com/photos/a-man-painting-a-wall-with-yellow-paint-1iho4gvI4-g" },
  plumbing: { src: "https://images.unsplash.com/photo-1768321916212-17ae334a3d63?w=800&q=70&auto=format&fit=crop", credit: "Olek Buzunov", page: "https://unsplash.com/photos/plumbing-pipes-being-installed-in-a-brick-wall-H1N-8oZR69M" },
  insulation: { src: "https://images.unsplash.com/photo-1548346835-0345c02743f2?w=800&q=70&auto=format&fit=crop", credit: "Arjun Kapoor", page: "https://unsplash.com/photos/gray-roof-sheets-with-water-8r6USMoL_0s" },
  finishing: { src: "https://images.unsplash.com/photo-1631193816258-28b44b21e78b?w=800&q=70&auto=format&fit=crop", credit: "Petr", page: "https://unsplash.com/photos/office-workspace-with-rows-of-desks-Ugnm0F4e00U" },
  hero: { src: "https://images.unsplash.com/photo-1712671593123-3b741e0f80bb?w=800&q=70&auto=format&fit=crop", credit: "WillFly SA", page: "https://unsplash.com/photos/an-aerial-view-of-a-building-under-construction-yvSFEhBWejo" },
  p1: { src: "https://images.unsplash.com/photo-1758304481667-71d545c91241?w=800&q=70&auto=format&fit=crop", credit: "Alex Reynolds", page: "https://unsplash.com/photos/aerial-view-of-a-modern-office-building-complex-rHvi-_-0jUU" },
  p2: { src: "https://images.unsplash.com/photo-1762779943673-fcb177e7fe56?w=800&q=70&auto=format&fit=crop", credit: "Sébastien Lavalaye", page: "https://unsplash.com/photos/long-hotel-hallway-with-red-carpet-and-wall-lamps-W4GKYkt4vqk" },
  p3: { src: "https://images.unsplash.com/photo-1764795849755-ab58c8fef307?w=800&q=70&auto=format&fit=crop", credit: "Cova Software", page: "https://unsplash.com/photos/modern-retail-store-interior-with-display-cases-and-lighting-W0POSa8LjBk" },
  p4: { src: "https://images.unsplash.com/photo-1775733924031-521cd86c69cc?w=800&q=70&auto=format&fit=crop", credit: "Aalo Lens", page: "https://unsplash.com/photos/modern-apartment-building-with-balconies-and-greenery-otrBpvmVmNk" },
  p5: { src: "https://images.unsplash.com/photo-1506071890253-834c8a93f835?w=800&q=70&auto=format&fit=crop", credit: "Simone Hutsch", page: "https://unsplash.com/photos/photo-of-gray-and-teal-metal-warehouse-under-clear-sky-fEwUlxVTnfw" },
  p6: { src: "https://images.unsplash.com/photo-1779682663979-df3179ce580d?w=800&q=70&auto=format&fit=crop", credit: "Max von Rahmel", page: "https://unsplash.com/photos/long-empty-hallway-with-wooden-floor-and-bright-windows-eKrFTQtyy68" },
  b1: { src: "https://images.unsplash.com/photo-1696531646934-8939d988ab0a?w=800&q=70&auto=format&fit=crop", credit: "Veronica Lorine", page: "https://unsplash.com/photos/a-green-and-white-wall-with-peeling-paint-UwlKZcHoOt4" },
  a1: { src: "https://images.unsplash.com/photo-1574693464259-4de81ffb9231?w=800&q=70&auto=format&fit=crop", credit: "Leo wang", page: "https://unsplash.com/photos/white-painted-wall-rh_6iWC575A" },
  b2: { src: "https://images.unsplash.com/photo-1692911436905-ec0f5a6cf910?w=800&q=70&auto=format&fit=crop", credit: "Elias", page: "https://unsplash.com/photos/a-hole-in-the-wall-of-a-bathroom-KnZhqTdIZTA" },
  a2: { src: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=70&auto=format&fit=crop", credit: "Lotus Design N Print", page: "https://unsplash.com/photos/modern-bathroom-with-shower-and-vanity-g51F6-WYzyU" },
};

/* شريط الأرقام: من محتوى الموقع نفسه (الخدمات والأقسام والمدن). أعداد العملاء أو المشاريع تتضاف لما يبقى لها إثبات */
const STATS = [
  { value: "+60", label: "خدمة متخصصة" },
  { value: "10", label: "أقسام رئيسية" },
  { value: "8", label: "مدن ومناطق" },
  { value: "24/7", label: "استقبال الطلبات" }
];

/* الخدمات */
const SERVICES = [
  { id: "leaks", icon: "💧", title: "كشف وعلاج تسربات المياه", img: PHOTOS.leaks.src, fallback: "assets/img/services/leaks.svg",
    short: "كشف إلكتروني دقيق لمصادر التسريب وإصلاحها بأقل تكسير ممكن.",
    points: ["كشف بالأجهزة الحرارية والصوتية بدون تكسير", "شبكات المياه والصرف والخزانات والمسابح", "تقرير فني بالصور قبل وبعد الإصلاح", "ضمان مكتوب على الأعمال"] },
  { id: "electrical", icon: "⚡", title: "أعمال الكهرباء", hub: "services/electrical", img: PHOTOS.electrical.src, fallback: "assets/img/services/electrical.svg",
    short: "تأسيس وتمديد الكهرباء، وصيانة الأعطال، وتركيب لوحات التوزيع والإنارة والأفياش للبيوت والمنشآت.",
    points: ["تأسيس وتمديد المواسير والأسلاك وتجهيز النقاط", "تشخيص وإصلاح أعطال الكهرباء وفصل القواطع", "تركيب وفحص لوحات التوزيع واستبدال القواطع", "تركيب الإنارة الداخلية والخارجية والأفياش والمفاتيح"] },
  { id: "painting", icon: "🎨", title: "الدهانات", hub: "services/painting", img: "assets/img/painting/painting-color-samples-768.webp", fallback: "assets/img/services/painting.svg",
    short: "دهانات داخلية وخارجية للفلل والشقق والمكاتب، ودهان واجهات وبروفايل، ومعالجة تقشر الدهان.",
    points: ["تجهيز الجدران بالمعجون والصنفرة والأساس", "دهانات داخلية ومقاومة للرطوبة ودهانات ديكورية", "دهان واجهات وتشطيب بروفايل خارجي", "دهان المكاتب على مراحل أو خارج أوقات الدوام"] },
  /* hub: رابط القسم الكامل للخدمة (اختياري)، بيظهر كزرار في صفحة «خدماتنا» للنسخة العربية بس */
  { id: "plumbing", icon: "🔧", title: "السباكة", hub: "services/plumbing", img: PHOTOS.plumbing.src, fallback: "assets/img/services/plumbing.svg",
    short: "تأسيس وتجديد شبكات المياه والصرف وتركيب الأدوات الصحية.",
    points: ["تأسيس كامل للمشاريع الجديدة", "تجديد الشبكات القديمة", "تركيب وصيانة المضخات والسخانات"] },
  { id: "insulation", icon: "🛡️", title: "العزل المائي والحراري", img: PHOTOS.insulation.src, fallback: "assets/img/services/insulation.svg",
    short: "عزل الأسطح ودورات المياه والخزانات لحماية المباني وتقليل استهلاك الطاقة.",
    points: ["عزل أسطح بالرولات والمواد السائلة", "عزل الخزانات الأرضية والعلوية", "عزل حراري لتقليل أحمال التكييف"] },
  { id: "pools", icon: "🏊", title: "خدمات المسابح", hub: "services/pools", img: "assets/img/hero/pool-insulation-hero-tablet.webp", fallback: "assets/img/services/insulation.svg",
    short: "ترميم المسابح وتجديد بلاطها، وصيانتها وتنظيفها، وكشف تسرباتها وعزل الحوض.",
    points: ["ترميم المسابح القديمة وتغيير البلاط والموزاييك", "تنظيف المسابح وصيانة المضخات والفلاتر", "كشف أسباب نقص منسوب الماء في المسبح", "عزل حوض المسبح أو إعادة عزله"] },
  { id: "marble", icon: "🪨", title: "تركيب الرخام والسيراميك", hub: "services/marble-ceramic", img: "assets/img/marble/ceramic-floor-tile-installation-768.webp", fallback: "assets/img/services/finishing.svg",
    short: "تركيب الرخام والجرانيت والسيراميك والبورسلين للأرضيات والدرج والجدران ورخام المطابخ.",
    points: ["رخام وجرانيت الأرضيات والمداخل", "رخام الدرج والجدران ورخام المطابخ", "تركيب السيراميك والبورسلين للحمامات والمطابخ"] },
  { id: "pest", icon: "🪳", title: "مكافحة الحشرات والتعقيم", hub: "services/pest-control", img: "assets/img/hero/pest-control-hero-tablet.webp", fallback: "assets/img/services/finishing.svg",
    short: "مكافحة الصراصير وبق الفراش والنمل الأبيض والقوارض، وتعقيم المنازل والمنشآت، وعقود رش دوري.",
    points: ["مكافحة الصراصير وبق الفراش والنمل", "مكافحة النمل الأبيض ورش الدفان قبل البناء", "مكافحة القوارض والزواحف وتركيب طارد الحمام", "تعقيم المنازل والمنشآت وعقود الرش الدوري"] },
  { id: "moving", icon: "🚚", title: "نقل العفش والأثاث", hub: "services/furniture-moving", img: "assets/img/hero/furniture-moving-hero-tablet.webp", fallback: "assets/img/services/finishing.svg",
    short: "نقل عفش الشقق والفلل والمكاتب، مع التغليف وفك وتركيب الأثاث والمكيفات، وونش رفع الأثاث.",
    points: ["نقل عفش الشقق والفلل داخل المدينة وبين المدن", "تغليف الأثاث وفك وتركيبه", "فك وتركيب المكيفات عند النقل", "ونش رفع الأثاث ونقل المكاتب والشركات"] },
  { id: "renovation", icon: "🏠", title: "ترميم المنازل والمباني (الرياض فقط)", hub: "services/renovation", img: "assets/img/marble/ceramic-floor-tile-installation-768.webp", fallback: "assets/img/services/finishing.svg",
    short: "ترميم المنازل والفلل والعمائر والحمامات في الرياض، بتنسيق السباكة والكهرباء والعزل والأرضيات والدهانات.",
    points: ["ترميم الفلل كاملة أو على مراحل", "ترميم العمائر والمداخل والممرات والشقق", "ترميم الحمامات من السباكة والعزل حتى البلاط", "نطاق عمل مكتوب ومراحل استلام واضحة"] },
  { id: "finishing", icon: "🏢", title: "التشطيبات والصيانة الدورية", img: PHOTOS.finishing.src, fallback: "assets/img/services/finishing.svg",
    short: "تشطيب المكاتب والفروع والوحدات، وعقود صيانة سنوية للمنشآت.",
    points: ["تشطيب مكاتب وفروع ومعارض تجارية", "جبس وأرضيات وأعمال ديكور", "عقود صيانة سنوية بزيارات مجدولة"] }
];

/* المشروعات (معرض الأعمال): بدّل الصور بصور شغلك الحقيقي بنفس الاسم أو غيّر المسار
   category لازم تكون واحدة من ids الخدمات فوق */
const PROJECTS = [
  { title: "صيانة شاملة للمجمعات الإدارية", client: "شركة عقارية", sector: "مكاتب إدارية", category: "finishing",  year: 2025, location: "الرياض", img: PHOTOS.p1.src, fallback: "assets/img/projects/p1.svg", desc: "عقد صيانة سنوي يشمل الكهرباء والسباكة والدهانات للمباني الإدارية متعددة الأدوار." },
  { title: "كشف وعلاج تسربات الفلل",      client: "فيلا سكنية",   sector: "فلل",         category: "leaks",      year: 2025, location: "الدمام", img: "assets/img/projects/villa-leak-detection-800.webp?v=20261209b", srcset: "assets/img/projects/villa-leak-detection-480.webp?v=20261209b 480w, assets/img/projects/villa-leak-detection-800.webp?v=20261209b 800w", fallback: "assets/img/projects/p2.svg", desc: "كشف التسربات بالأجهزة دون تكسير، وإصلاح موضعي مع تقرير مصور." },
  { title: "تأسيس كهرباء الفروع التجارية",     client: "سلسلة متاجر",  sector: "تجزئة",        category: "electrical", year: 2024, location: "القصيم", img: PHOTOS.p3.src, fallback: "assets/img/projects/p3.svg", desc: "تأسيس وتشطيب كامل للشبكة الكهربائية واللوحات والإنارة." },
  { title: "دهانات المجمعات السكنية",           client: "شركة تطوير",   sector: "سكني",          category: "painting",   year: 2024, location: "الرياض", img: PHOTOS.p4.src, fallback: "assets/img/projects/p4.svg", desc: "دهانات خارجية وداخلية لعمائر المجمعات السكنية." },
  { title: "عزل أسطح المستودعات",          client: "شركة لوجستية", sector: "صناعي",          category: "insulation", year: 2024, location: "الخبر",   img: PHOTOS.p5.src, fallback: "assets/img/projects/p5.svg", desc: "عزل مائي وحراري للأسطح ذات المساحات الكبيرة." },
  { title: "تجديد شبكات سباكة المدارس",      client: "مدارس أهلية",  sector: "تعليم",          category: "plumbing",   year: 2023, location: "بريدة", img: PHOTOS.p6.src, fallback: "assets/img/projects/p6.svg", desc: "استبدال شبكات المياه والصرف وتركيب أدوات صحية جديدة." }
];

/* القطاعات اللي بنخدمها */
const SECTORS = ["المجمعات الإدارية والمكاتب", "الفنادق والشقق الفندقية", "المستشفيات والعيادات", "المدارس والجامعات", "المصانع والمستودعات", "المراكز التجارية والفروع", "شركات التطوير العقاري", "شركات إدارة المرافق"];

/* العملاء: حط شعارات العملاء في assets/img/clients (بعد موافقتهم) */
const CLIENTS = [
  { name: "عميل 1", logo: "" }, { name: "عميل 2", logo: "" }, { name: "عميل 3", logo: "" },
  { name: "عميل 4", logo: "" }, { name: "عميل 5", logo: "" }, { name: "عميل 6", logo: "" }
];

/* الأسئلة الشائعة */
const FAQ = [
  { q: "هل تتعاملون مع الشركات بعقود سنوية؟", a: "نعم، نقدم عقود صيانة سنوية للمنشآت تشمل زيارات دورية مجدولة واستجابة للطوارئ، مع تقارير فنية بعد كل زيارة." },
  { q: "كيف نحصل على عرض سعر لمنشأتنا؟", a: "أرسل بيانات المنشأة ونطاق العمل من صفحة طلب عرض السعر، ويتواصل معك مهندس لترتيب زيارة معاينة ثم نرسل عرضًا فنيًا وماليًا مفصلًا." },
  { q: "هل يمكن التنفيذ دون تعطيل العمل في المنشأة؟", a: "نعم، نجدول الأعمال خارج أوقات الدوام أو على مراحل بما يناسب طبيعة تشغيل منشأتك." },
  { q: "ما المناطق التي تغطونها؟", a: "نغطي حاليًا الرياض والدمام والخبر، ويمكن تنفيذ المشاريع الكبيرة في مدن أخرى حسب الاتفاق." },
  { q: "هل تقدمون ضمانًا على الأعمال؟", a: "نعم، يُكتب الضمان في العقد حسب نوع البند، إضافة إلى تقرير تسليم موثق بالصور." }
];

/* ===== حاسبة التكلفة التقريبية =====
   TODO: كل الأسعار دي أمثلة، حط أسعاركم الحقيقية (ريال سعودي)
   unit: وحدة القياس، min/max: سعر الوحدة، minTotal: أقل قيمة للطلب */
const PRICING = {
  leaks:      { unit: "م²",  label: "مساحة المنشأة", min: 4,   max: 8,   minTotal: 1500 },
  electrical: { unit: "م²",  label: "مساحة التأسيس", min: 60,  max: 110, minTotal: 5000 },
  painting:   { unit: "م²",  label: "مساحة الحوائط", min: 18,  max: 35,  minTotal: 3000 },
  plumbing:   { unit: "م²",  label: "مساحة المنشأة", min: 45,  max: 90,  minTotal: 4000 },
  insulation: { unit: "م²",  label: "مساحة السطح",   min: 35,  max: 70,  minTotal: 3500 },
  finishing:  { unit: "م²",  label: "مساحة التشطيب", min: 350, max: 900, minTotal: 20000 }
};
/* معامل حسب حالة الموقع */
const PRICING_CONDITION = [
  { id: "new",  label: "مبنى جديد / على العظم", factor: 1 },
  { id: "used", label: "مبنى مستخدم (تجديد)",  factor: 1.15 },
  { id: "live", label: "منشأة تعمل (تنفيذ خارج الدوام)", factor: 1.25 }
];

/* ===== معرض قبل وبعد =====
   حط صورتين بنفس المقاس لكل مشروع */
const BEFORE_AFTER = [
  { title: "دهانات واجهات المباني الإدارية", before: PHOTOS.b1.src, after: PHOTOS.a1.src, beforeFallback: "assets/img/before-after/1-before.svg", afterFallback: "assets/img/before-after/1-after.svg" },
  { title: "علاج الرطوبة والتسرب في حمامات الفنادق", before: PHOTOS.b2.src, after: PHOTOS.a2.src, beforeFallback: "assets/img/before-after/2-before.svg", afterFallback: "assets/img/before-after/2-after.svg" }
];

/* ===== حجز زيارة معاينة ===== */
const VISIT_SLOTS = ["9:00 - 11:00 صباحًا", "11:00 صباحًا - 1:00 ظهرًا", "1:00 - 3:00 عصرًا", "3:00 - 5:00 مساءً"];
const VISIT_OFF_DAYS = [5]; // 5 = الجمعة (0 = الأحد)

/* ===== آراء العملاء =====
   TODO: حط آراء حقيقية بس (بعد إذن العميل). القسم بيعرض "شاركنا تجربتك" لو القائمة فاضية.
   مثال:
   { name: "م. أحمد", role: "مدير المرافق", company: "شركة ...", stars: 5, text: "...", reply: "شكرًا لثقتكم" }
*/
/* آراء العملاء: تقييمات حقيقية بس، بعد موافقة العميل. القسم بيفضل مخفي طول ما القائمة فاضية.
   مثال: { text: "نص التقييم", service: "كشف تسربات المياه", city: "الرياض", stars: 5,
           text_en: "", service_en: "Water leak detection", city_en: "Riyadh", name: "" } */
const REVIEWS = [];

/* ===== مصمم لقطاعك ===== */
const AUDIENCES = [
  { icon: "🏢", title: "المكاتب والمجمعات الإدارية", lead: "بيئة عمل جاهزة دائمًا.",
    points: ["صيانة وقائية مجدولة خارج الدوام", "استجابة سريعة لأعطال الكهرباء والتسربات", "تجديد الدهانات بدون إيقاف العمل", "تقارير دورية لإدارة المرافق"] },
  { icon: "🏨", title: "الفنادق والمستشفيات", lead: "تشغيل مستمر بلا انقطاع.",
    points: ["كشف تسربات بدون تكسير ولا إزعاج للنزلاء", "العمل على مراحل حسب الإشغال", "فرق طوارئ على مدار الساعة", "التزام بمعايير السلامة والنظافة"] },
  { icon: "🏭", title: "المصانع والمستودعات", lead: "حماية الأصول وتقليل التوقف.",
    points: ["عزل الأسطح الكبيرة مائيًا وحراريًا", "صيانة اللوحات والأحمال الكهربائية", "دهانات إيبوكسي للأرضيات", "جداول تنفيذ تناسب ورديات التشغيل"] },
  { icon: "🏗️", title: "شركات التطوير وإدارة المرافق", lead: "شريك تنفيذ تعتمد عليه.",
    points: ["تشطيب وتسليم وحدات بالجملة", "عقود صيانة لكل محفظة العقارات", "تسعير واضح لكل بند", "مهندس مسؤول عن كل مشروع"] }
];
