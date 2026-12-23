<?php
/* Customer reviews: anyone can send one, but it stays "pending" and is NOT shown on the site
   until an admin approves it, from admin.html or from the signed link in the notification email.
   The phone number is never shown publicly. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$a = $_GET['a'] ?? '';

/* Signed moderation link: valid for one review, for 30 days, without a login.
   The key is derived from the server-only config, so it never appears in Git. */
const MOD_DAYS = 30;
function mod_token(int $id, string $created): string {
    $key = hash('sha256', 'review-moderation|' . cfg()['db_pass'] . '|' . (cfg()['admin_setup_code'] ?? ''));
    return hash_hmac('sha256', $id . '|' . $created, $key);
}
function mod_find(int $id, string $t): ?array { // null = wrong, expired or missing link
    $st = db()->prepare("SELECT id,name,city,service,stars,text,phone,status,created_at,verified FROM reviews WHERE id=? AND created_at > (NOW() - INTERVAL " . MOD_DAYS . " DAY)");
    $st->execute([$id]);
    $r = $st->fetch();
    if (!$r || $t === '' || !hash_equals(mod_token((int)$r['id'], $r['created_at']), $t)) return null;
    return $r;
}
function mod_url(int $id, string $created): string {
    $base = rtrim(cfg()['site_url'] ?? 'https://azzain.co', '/');
    return $base . '/api/reviews.php?a=moderate&id=' . $id . '&t=' . mod_token($id, $created);
}

if ($a === 'list') { // public: approved reviews only
    $rows = db()->query("SELECT name,city,service,stars,text,verified FROM reviews WHERE status='approved' ORDER BY reviewed_at DESC, id DESC LIMIT 30")->fetchAll();
    foreach ($rows as &$r) { $r['stars'] = (int)$r['stars']; $r['verified'] = (bool)$r['verified']; }
    out(['ok' => true, 'reviews' => $rows]);
}

if ($a === 'invite') { // checks a private invite link before the form opens; returns only the first name
    if (too_many('review_inv', client_ip(), 30, 60)) fail(429, 'too_many');
    note_attempt('review_inv', client_ip());
    $r = invite_find((string)($_GET['code'] ?? ''));
    if (!$r) fail(404, 'bad_link');
    $first = preg_split('/\s+/u', trim((string)$r['name']))[0] ?? '';
    out(['ok' => true, 'name' => $first, 'used' => $r['used']]);
}

if ($a === 'create') {
    $d = input();
    if (str($d, 'website') !== '') { sec_log('honeypot', ['form' => 'review']); out(['ok' => true]); } // honeypot field filled by bots
    if (too_many('review', client_ip(), 3, 60)) fail(429, 'too_many');
    $text = str($d, 'text', 800);
    $stars = (int)($d['stars'] ?? 0);
    $phone = norm_phone(str($d, 'phone', 30));
    $name_in = str($d, 'name', 80);
    if (mb_strlen($text) < 10 || $stars < 1 || $stars > 5 || mb_strlen($name_in) < 2
        || !preg_match('/^\+?\d{9,15}$/', $phone)) fail(422, 'invalid_input');
    note_attempt('review', client_ip());
    $name = str($d, 'name', 80); $city = str($d, 'city', 60); $service = str($d, 'service', 80);
    $inv = null;
    if (str($d, 'invite', 60) !== '') {
        $inv = invite_find(str($d, 'invite', 60));
        if (!$inv) fail(422, 'bad_link');
        if ($inv['used']) fail(409, 'already_reviewed');
    }
    try {
        db()->prepare("INSERT INTO reviews (name,city,service,stars,text,phone,request_id,verified) VALUES (?,?,?,?,?,?,?,?)")
            ->execute([$name, $city, $service, $stars, $text, $phone, $inv ? (int)$inv['id'] : null, $inv ? 1 : 0]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') fail(409, 'already_reviewed');
        throw $e;
    }
    $id = (int)db()->lastInsertId();
    $notify = cfg()['notify_email'] ?? '';
    if ($notify !== '') {
        $created = (string)db()->query("SELECT created_at FROM reviews WHERE id=" . $id)->fetchColumn();
        $stars_txt = str_repeat('★', $stars) . str_repeat('☆', 5 - $stars);
        $body = ($inv ? "✓ عميل موثّق: التقييم جاي من رابط التقييم الخاص بطلب" . ($inv['ref'] ? ' ' . $inv['ref'] : ' رقم ' . $inv['id']) . " (" . $inv['name'] . ").\n\n" : "")
            . "وصل تقييم جديد على الموقع، ومش هيظهر غير لما توافق عليه.\n\n"
            . "التقييم: $stars_txt ($stars/5)\n"
            . ($name !== '' ? "الاسم: $name\n" : '')
            . ($service !== '' ? "الخدمة: $service\n" : '')
            . ($city !== '' ? "المدينة: $city\n" : '')
            . ($phone !== '' ? "الجوال (لا يظهر للزوار): $phone\n" : '')
            . "\n«{$text}»\n\n"
            . "للنشر أو الرفض افتح الرابط ده (صالح " . MOD_DAYS . " يوم، ومتبعتهوش لحد):\n" . mod_url($id, $created) . "\n\n"
            . "أو من لوحة التحكم: " . rtrim(cfg()['site_url'] ?? 'https://azzain.co', '/') . "/admin.html (تبويب التقييمات)";
        send_mail($notify, ($inv ? '✓ عميل موثّق: ' : '') . "تقييم جديد $stars/5 بانتظار موافقتك", $body);
    }
    out(['ok' => true]);
}

/* Page opened from the email link. It only SHOWS the review: nothing changes until a button is pressed,
   so mail scanners that open links cannot approve or reject anything. */
if ($a === 'moderate') {
    $id = (int)($_GET['id'] ?? 0); $t = (string)($_GET['t'] ?? '');
    header('X-Robots-Tag: noindex, nofollow');
    header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'");
    header('Cache-Control: no-store');
    header('Content-Type: text/html; charset=utf-8');
    $e = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
    $r = mod_find($id, $t); $err = 'الرابط غير صالح أو انتهت صلاحيته. راجع التقييم من لوحة التحكم.';
    $labels = ['pending' => 'قيد المراجعة', 'approved' => 'منشور في الموقع', 'rejected' => 'مرفوض (مخفي)'];
    echo '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>مراجعة تقييم | زينوفا</title>'
        . '<style>body{font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:#f5f1e8;color:#2b2b2b;margin:0;padding:24px}.c{max-width:520px;margin:auto;background:#fff;border-radius:16px;border-top:4px solid #cfa95e;padding:24px;box-shadow:0 10px 30px rgba(11,59,48,.1)}h1{color:#0b3b30;font-size:1.3rem;margin:0 0 12px}.st{color:#cfa95e;font-size:1.4rem;letter-spacing:2px}.t{font-size:1.1rem;line-height:1.9;margin:12px 0}.m{color:#6b7280;font-size:.95rem}.b{display:flex;gap:10px;margin-top:20px}button{flex:1;font:inherit;font-weight:700;border:0;border-radius:12px;padding:14px;cursor:pointer}.ok{background:#0b3b30;color:#efdcab}.no{background:#fff;color:#b42318;border:2px solid #b42318}.s{margin-top:16px;font-weight:700;color:#0b3b30}.err{color:#b42318}</style></head><body><div class="c">';
    if (!$r) { echo '<h1>مراجعة تقييم</h1><p class="err">' . $e($err) . '</p></div></body></html>'; exit; }
    echo '<h1>مراجعة تقييم</h1>' . (!empty($r['verified']) ? '<p class="s">✓ عميل موثّق (من رابط تقييم خاص بطلب حقيقي)</p>' : '') . '<div class="st">' . str_repeat('★', (int)$r['stars']) . '<span style="color:#ddd">' . str_repeat('★', 5 - (int)$r['stars']) . '</span></div>'
        . '<p class="t">«' . $e($r['text']) . '»</p>'
        . '<p class="m">' . $e(implode(' · ', array_filter([$r['name'], $r['service'], $r['city']])) ?: 'بدون اسم') . ($r['phone'] !== '' ? ' · <span dir="ltr">' . $e($r['phone']) . '</span> (لا يظهر)' : '') . '<br>' . $e(substr($r['created_at'], 0, 16)) . '</p>'
        . '<p class="s" id="s">الحالة الآن: ' . $e($labels[$r['status']] ?? $r['status']) . '</p>'
        . '<div class="b"><button class="ok" data-s="approved">نشر في الموقع</button><button class="no" data-s="rejected">رفض / إخفاء</button></div>'
        . '<p class="m">تقدر تغيّر قرارك في أي وقت من لوحة التحكم.</p></div>'
        . '<script>document.querySelectorAll("button").forEach(function(b){b.onclick=function(){var s=document.getElementById("s");s.textContent="جاري الحفظ…";fetch("reviews.php?a=moderate_do",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:' . (int)$r['id'] . ',t:' . json_encode($t) . ',status:b.dataset.s})}).then(function(r){return r.json()}).then(function(d){s.textContent=d.ok?(b.dataset.s==="approved"?"تم النشر في الموقع ✅":"تم الرفض، والتقييم مخفي ✅"):"حصل خطأ، جرّب من لوحة التحكم."}).catch(function(){s.textContent="تعذر الاتصال، حاول مرة أخرى."})}})</script>'
        . '</body></html>';
    exit;
}

if ($a === 'moderate_do') {
    $d = input();
    if (too_many('review_mod', client_ip(), 30, 60)) fail(429, 'too_many');
    note_attempt('review_mod', client_ip());
    $r = mod_find((int)($d['id'] ?? 0), str($d, 't', 100));
    if (!$r) fail(403, 'bad_link');
    $status = str($d, 'status', 12);
    if (!in_array($status, ['approved', 'rejected'], true)) fail(422, 'bad_status');
    db()->prepare("UPDATE reviews SET status=?, reviewed_at=NOW() WHERE id=?")->execute([$status, (int)$r['id']]);
    sec_log('email_link_review_set', ['review' => (int)$r['id'], 'status' => $status], 'audit');
    out(['ok' => true, 'status' => $status]);
}

fail(404, 'unknown_action');
