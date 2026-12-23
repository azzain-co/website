<?php
/* Requests from the site forms, the customer's own list, and public project tracking. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$a = $_GET['a'] ?? '';

function with_updates(array $rows): array {
    if (!$rows) return [];
    $ids = array_column($rows, 'id');
    $in = implode(',', array_fill(0, count($ids), '?'));
    $st = db()->prepare("SELECT request_id,text,created_at FROM request_updates WHERE request_id IN ($in) ORDER BY created_at, id");
    $st->execute($ids);
    $by = [];
    foreach ($st->fetchAll() as $u) $by[$u['request_id']][] = ['text' => $u['text'], 'date' => substr($u['created_at'], 0, 10)];
    foreach ($rows as &$r) { $r['updates'] = $by[$r['id']] ?? []; $r['id'] = (int)$r['id']; $r['stage'] = (int)$r['stage']; $r['progress'] = (int)$r['progress']; }
    return $rows;
}

if ($a === 'create') {
    $d = input();
    if (str($d, 'website') !== '') { sec_log('honeypot', ['form' => 'request']); out(['ok' => true]); } // honeypot field filled by bots
    if (too_many('request', client_ip(), 15, 60)) fail(429, 'too_many');
    $type = str($d, 'type', 20); if (!in_array($type, REQUEST_TYPES, true)) $type = 'other';
    $email = strtolower(str($d, 'email', 190)); if ($email !== '' && !valid_email($email)) $email = '';
    $phone = norm_phone(str($d, 'phone', 30));
    $message = str($d, 'message', 4000);
    if ($message === '' || ($phone === '' && $email === '')) fail(422, 'invalid_input');
    /* Spam limits: one device 15/hour and 40/day; one phone or email 5/hour (repeated sends of the same form). */
    $contact = $phone !== '' ? $phone : $email;
    if (too_many('request_day', client_ip(), 40, 1440) || too_many('request_contact', $contact, 5, 60)) fail(429, 'too_many');
    note_attempt('request', client_ip()); note_attempt('request_day', client_ip()); note_attempt('request_contact', $contact);
    $u = current_user();
    $uid = $u['id'] ?? null;
    if (!$uid && $email !== '') {
        $st = db()->prepare("SELECT id FROM users WHERE email=? AND email_verified_at IS NOT NULL"); $st->execute([$email]);
        $uid = ($x = $st->fetchColumn()) ? (int)$x : null;
    }
    if ($u && $email === '') $email = $u['email'];
    db()->prepare("INSERT INTO requests (user_id,own_link,type,title,name,company,phone,email,message) VALUES (?,?,?,?,?,?,?,?,?)")
        ->execute([$uid, $u ? 1 : 0, $type, str($d, 'title', 200), str($d, 'name', 120), str($d, 'company', 160), $phone, $email, $message]);
    out(['ok' => true, 'id' => (int)db()->lastInsertId()]);
}

if ($a === 'mine') {
    $u = require_user();
    $st = db()->prepare("SELECT id,ref,type,status,stage,progress,title,company,message,created_at,updated_at FROM requests WHERE user_id=? AND (own_link=1 OR ?=1) ORDER BY created_at DESC LIMIT 200");
    $st->execute([$u['id'], $u['email_verified'] ? 1 : 0]);
    out(['ok' => true, 'requests' => with_updates($st->fetchAll())]);
}

if ($a === 'track') {
    $ref = strtoupper(trim((string)($_GET['ref'] ?? ''))); $last4 = preg_replace('/\D/', '', (string)($_GET['last4'] ?? ''));
    if ($ref === '' || strlen($last4) !== 4) fail(422, 'invalid_input');
    if (too_many('track', client_ip(), 30, 15)) fail(429, 'too_many');
    note_attempt('track', client_ip());
    $st = db()->prepare("SELECT id,ref,status,stage,progress,title,phone FROM requests WHERE ref=?");
    $st->execute([$ref]);
    $r = $st->fetch();
    if (!$r || substr($r['phone'], -4) !== $last4) out(['ok' => true, 'project' => null]);
    unset($r['phone']);
    out(['ok' => true, 'project' => with_updates([$r])[0]]);
}

fail(404, 'unknown_action');
