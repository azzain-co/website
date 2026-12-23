/* اتصال بالسيرفر (نظام الحسابات والطلبات) — بيتحمل في كل الصفحات */
const API = {
  async call(path, body) {
    const opt = { credentials: "same-origin", headers: { "Accept": "application/json" } };
    if (body !== undefined) { opt.method = "POST"; opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(body); }
    let res, data;
    try { res = await fetch(BASE + "api/" + path, opt); data = await res.json(); }
    catch (e) { return { ok: false, error: "network" }; }
    if (!data || typeof data !== "object") return { ok: false, error: "server" };
    return data;
  }
};

/* حفظ طلبات الفورمز في لوحة التحكم (في الخلفية، من غير ما يأخر فتح واتساب) */
function saveRequest(type, d, lines) {
  try {
    const body = JSON.stringify({
      type, name: d.name || "", company: d.company || "", phone: d.phone || "", email: d.email || "",
      title: lines[0] || "", message: lines.filter(Boolean).join("\n"), website: d.website || ""
    });
    fetch(BASE + "api/requests.php?a=create", { method: "POST", credentials: "same-origin", keepalive: true,
      headers: { "Content-Type": "application/json" }, body }).catch(() => {});
  } catch (e) { /* الحفظ اختياري، واتساب هو الأساس */ }
}

const API_ERRORS = {
  network: T("تعذر الاتصال بالسيرفر، حاول مرة أخرى.", "Could not reach the server, please try again."),
  invalid_input: T("تأكد من البيانات المدخلة.", "Please check the details you entered."),
  weak_password: T("كلمة المرور لازم تكون 8 أحرف على الأقل.", "Password must be at least 8 characters."),
  email_taken: T("البريد ده مسجل بالفعل، سجّل دخول أو استرجع كلمة المرور.", "This email is already registered. Log in or reset your password."),
  wrong_credentials: T("البريد أو كلمة المرور غير صحيحة.", "Wrong email or password."),
  too_many: T("محاولات كثيرة، انتظر شوية وحاول تاني.", "Too many attempts, please wait and try again."),
  login_locked: T("أُوقف الدخول مؤقتًا لمدة 15 دقيقة بعد 3 محاولات خاطئة. يمكنك استخدام «نسيت كلمة المرور» الآن.", "Login is paused for 15 minutes after 3 wrong attempts. You can use “Forgot password” now."),
  invalid_token: T("رابط إعادة التعيين غير صالح أو انتهت صلاحيته.", "This reset link is invalid or expired."),
  login_required: T("سجّل دخول الأول.", "Please log in first."),
  admin_only: T("الصفحة دي للإدارة فقط.", "Admins only."),
  ref_taken: T("رقم المشروع مستخدم لمشروع تاني.", "This project number is already used."),
  bad_ref: T("رقم المشروع: حروف إنجليزية كبيرة وأرقام وشرطة فقط (3-20).", "Project number: capital letters, digits and dashes (3-20)."),
  no_such_user: T("مفيش حساب بالبريد ده.", "No account with this email."),
  cannot_demote_self: T("مينفعش تشيل صلاحية الإدارة من حسابك.", "You can't remove your own admin role."),
  bad_link: T("رابط التقييم غير صالح. يمكنك إرسال تقييمك من الفورم العام.", "This review link is not valid. You can still use the public form."),
  already_reviewed: T("تم استلام تقييم لهذا الطلب مسبقًا. شكرًا لك.", "A review for this job was already received. Thank you."),
  not_configured: T("النظام لسه مش متجهز على السيرفر.", "The system is not configured on the server yet.")
};
const apiError = (r) => API_ERRORS[r && r.error] || T("حصل خطأ، حاول مرة أخرى.", "Something went wrong, please try again.");
