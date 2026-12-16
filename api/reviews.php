<?php
/* Customer reviews: anyone can send one, but it stays "pending" and is NOT shown on the site
   until an admin approves it from admin.html. The phone number is never shown publicly. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$a = $_GET['a'] ?? '';

if ($a === 'list') { // public: approved reviews only
    $rows = db()->query("SELECT name,city,service,stars,text FROM reviews WHERE status='approved' ORDER BY reviewed_at DESC, id DESC LIMIT 30")->fetchAll();
    foreach ($rows as &$r) $r['stars'] = (int)$r['stars'];
    out(['ok' => true, 'reviews' => $rows]);
}

if ($a === 'create') {
    $d = input();
    if (str($d, 'website') !== '') out(['ok' => true]); // honeypot field filled by bots
    if (too_many('review', client_ip(), 3, 60)) fail(429, 'too_many');
    $text = str($d, 'text', 800);
    $stars = (int)($d['stars'] ?? 0);
    $phone = norm_phone(str($d, 'phone', 30));
    if (mb_strlen($text) < 10 || $stars < 1 || $stars > 5) fail(422, 'invalid_input');
    note_attempt('review', client_ip());
    db()->prepare("INSERT INTO reviews (name,city,service,stars,text,phone) VALUES (?,?,?,?,?,?)")
        ->execute([str($d, 'name', 80), str($d, 'city', 60), str($d, 'service', 80), $stars, $text, $phone]);
    $notify = cfg()['notify_email'] ?? '';
    if ($notify !== '') send_mail($notify, 'تقييم جديد بانتظار المراجعة', "وصل تقييم جديد ($stars/5) على الموقع.\nراجعه من لوحة التحكم: تبويب «التقييمات».\n\n$text");
    out(['ok' => true]);
}

fail(404, 'unknown_action');
