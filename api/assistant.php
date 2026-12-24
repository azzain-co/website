<?php
/* Zainova assistant: passes one visitor question to the assistant service and returns its answer, or passes a yes/no vote on an answer.
   The service address and the signing key are in _private/ on the server only. Nothing about a question is stored or logged here:
   only a count per visitor, for the limits. The assistant service keeps a short general form of the question for 90 days,
   with a code that cannot be turned back into an IP address without the key. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

const Q_MAX = 400;

// "contact": the page shows the call and WhatsApp buttons instead of an answer.
function contact(string $why): never { out(['ok' => true, 'status' => 'contact', 'why' => $why]); }
function mask(string $t): string { // the page masks too; this covers calls that skip it
    $t = preg_replace('/[^\s@]+@[^\s@]+\.[^\s@]+/u', '[…]', $t) ?? '';
    return preg_replace('/\+?[\d٠-٩](?:[\s-]?[\d٠-٩]){6,}/u', '[…]', $t) ?? '';
}

$d = input();
if (str($d, 'website') !== '') { sec_log('honeypot', ['form' => 'assistant']); contact('off'); }
$vote = array_key_exists('vote', $d);
$id = str($d, 'id', 64);
$q = mask(str($d, 'q', Q_MAX));
if ($vote ? !in_array($d['vote'], [0, 1], true) || !preg_match('/^[a-f0-9-]{36}$/', $id) : mb_strlen($q) < 2) fail(422, 'invalid_input');

$dir = __DIR__ . '/../_private';
$url = is_file("$dir/assistant.url") ? trim((string)file_get_contents("$dir/assistant.url")) : '';
$key = is_file("$dir/assistant.key") ? (string)file_get_contents("$dir/assistant.key") : '';
if (!preg_match('~^(https://|http://127\.0\.0\.1:)~', $url) || $key === '') contact('off'); // delete assistant.url to switch the assistant off

$ip = client_ip();
if ($vote) {
    if (too_many('ai_vote', $ip, 40, 1440)) contact('limit');
    note_attempt('ai_vote', $ip);
} else {
    if (too_many('ai_ip', $ip, 10, 10) || too_many('ai_ip', $ip, 40, 1440)) contact('limit');
    note_attempt('ai_ip', $ip);
}
$visitor = substr(hash_hmac('sha256', $ip, $key), 0, 24); // tells visitors apart without their address

$history = [];
foreach (array_slice(is_array($d['history'] ?? null) ? $d['history'] : [], -8) as $h) {
    if (!is_array($h)) continue;
    $t = mask(str($h, 'text', 700));
    if ($t !== '') $history[] = ['role' => ($h['role'] ?? '') === 'model' ? 'model' : 'user', 'text' => $t];
}
$body = json_encode($vote ? ['vote' => $d['vote'], 'id' => $id, 'v' => $visitor]
    : ['q' => $q, 'history' => $history, 'lang' => str($d, 'lang', 2) === 'en' ? 'en' : 'ar', 'v' => $visitor], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
$time = (string)time();
if (!openssl_sign("$time\n$body", $sign, $key, OPENSSL_ALGO_SHA256)) { sec_log('assistant_key', [], 'errors'); contact('busy'); }

$ch = curl_init($url);
curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 25,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', "x-zv-time: $time", 'x-zv-sign: ' . base64_encode($sign)], CURLOPT_POSTFIELDS => $body]);
$raw = curl_exec($ch);
$http = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$r = is_string($raw) ? json_decode($raw, true) : null;
if ($http !== 200 || !is_array($r) || empty($r['ok'])) { sec_log('assistant_error', ['http' => $http], 'errors'); contact('busy'); }

if ($vote) out(['ok' => true]);

// Only known fields reach the page, and only links inside this website.
$links = [];
foreach (array_slice(is_array($r['links'] ?? null) ? $r['links'] : [], 0, 2) as $l)
    if (is_array($l) && preg_match('~^/[\w/#-]*$~', str($l, 'url', 200))) $links[] = ['title' => str($l, 'title', 200), 'url' => str($l, 'url', 200)];
out(['ok' => true, 'status' => str($r, 'status', 20), 'danger' => str($r, 'danger', 20), 'why' => str($r, 'why', 20),
    'answer' => str($r, 'answer', 1500), 'ready' => !empty($r['ready']), 'id' => str($r, 'id', 64), 'links' => $links]);
