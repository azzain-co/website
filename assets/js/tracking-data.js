/* ===== متابعة المشاريع =====
   مهم: الملف ده عام وأي حد يقدر يشوفه، فما تحطش فيه بيانات حساسة (أسعار، عناوين، أسماء أشخاص).
   حط بس: رقم المشروع، آخر 4 أرقام من جوال العميل، المراحل، والتحديثات العامة.
   للمتابعة الحقيقية الآمنة بعدين: نربطها بقاعدة بيانات أو Google Sheet.
   current = رقم المرحلة الحالية (من 0) */
const TRACK_STAGES = ["استلام الطلب", "المعاينة", "عرض السعر والتعاقد", "التنفيذ", "الفحص والتسليم", "فترة الضمان"];

const TRACKING = {
  "DEMO-1001": {
    demo: true, // مثال تجريبي: احذفه بعد إضافة مشاريع حقيقية
    phoneLast4: "0000",
    title: "مثال تجريبي: صيانة شاملة لمبنى إداري",
    current: 3,
    progress: 60,
    updates: [
      { date: "2026-11-01", text: "تم استلام الطلب وتحديد موعد المعاينة." },
      { date: "2026-11-03", text: "تمت المعاينة ورفع التقرير الفني." },
      { date: "2026-11-05", text: "توقيع العقد وبدء التجهيز." },
      { date: "2026-11-08", text: "جارٍ تنفيذ أعمال الكهرباء في الدور الثالث." }
    ]
  }
};

/* النسخة الإنجليزية */
if (typeof LANG !== "undefined" && LANG === "en") {
  TRACK_STAGES.splice(0, TRACK_STAGES.length, "Request received", "Site inspection", "Quote & contract", "Execution", "Testing & handover", "Warranty period");
  Object.assign(TRACKING["DEMO-1001"], {
    title: "Demo example: full maintenance for an office building",
    updates: [
      { date: "2026-11-01", text: "Request received and inspection scheduled." },
      { date: "2026-11-03", text: "Site inspection done and technical report submitted." },
      { date: "2026-11-05", text: "Contract signed and mobilization started." },
      { date: "2026-11-08", text: "Electrical works in progress on the third floor." }
    ]
  });
}
