<?php
/* Shared code for the login system: settings, database, sessions, security checks.
   Secrets live in ../_private/config.php on the server (not in Git). */
declare(strict_types=1);

const STATUSES = ['new', 'contacted', 'inspection', 'quoted', 'in_progress', 'done', 'cancelled'];
const REQUEST_TYPES = ['quote', 'estimate', 'contract', 'visit', 'other'];
const REVIEW_STATUSES = ['pending', 'approved', 'rejected'];
const STAGES_COUNT = 6; // matches TRACK_STAGES in assets/js/tracking-data.js

/* ---------- Security logs (docs/SECURITY-STANDARD.md) ----------
   Server-only files in _private/logs (blocked from the web). One JSON line per event; files older than 90 days are removed.
   Never log passwords, tokens, message text or full email addresses. */
header_remove('X-Powered-By');
function log_dir(): ?string {
    $dir = __DIR__ . '/../_private/logs';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    return is_dir($dir) && is_writable($dir) ? $dir : null;
}
function mask_email(string $e): string {
    $at = strpos($e, '@');
    return $at === false ? '' : mb_substr($e, 0, 2) . '***' . substr($e, $at);
}
function sec_log(string $event, array $data = [], string $file = 'security'): void {
    $dir = log_dir(); if (!$dir) return;
    $line = json_encode(['t' => gmdate('c'), 'ev' => $event, 'ip' => $_SERVER['REMOTE_ADDR'] ?? '', 'ua' => mb_substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 160)] + $data,
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $path = "$dir/$file-" . gmdate('Y-m') . '.log';
    $new = !is_file($path);
    @file_put_contents($path, $line . "\n", FILE_APPEND | LOCK_EX);
    if ($new) @chmod($path, 0600); // server-only: owner can read, nobody else
    if (random_int(1, 200) === 1) foreach (glob("$dir/*.log") ?: [] as $f) if (filemtime($f) < time() - 90 * 86400) @unlink($f);
}
/* Security alert by email to the owner (notify_email in the server config), at most 10 per hour. */
function alert_owner(string $subject, string $body): void {
    $to = (string)(cfg()['notify_email'] ?? '');
    if ($to === '' || too_many('alert_mail', 'owner', 10, 60)) return;
    note_attempt('alert_mail', 'owner');
    send_mail($to, '⚠️ تنبيه أمني - زينوفا: ' . $subject, $body . "\n\nالوقت (UTC): " . gmdate('Y-m-d H:i') . "\nعنوان IP: " . ($_SERVER['REMOTE_ADDR'] ?? '') . "\n\nإذا لم تكن أنت من قام بذلك، غيّر كلمة المرور فورًا وراجع لوحة التحكم.");
}
/* Unexpected errors: logged on the server, and the visitor gets a short generic answer (no paths, SQL or versions). */
set_exception_handler(function (Throwable $e): void {
    sec_log('error', ['type' => get_class($e), 'msg' => mb_substr($e->getMessage(), 0, 300), 'at' => basename($e->getFile()) . ':' . $e->getLine(),
        'url' => mb_substr((string)($_SERVER['REQUEST_URI'] ?? ''), 0, 200)], 'errors');
    if (!headers_sent()) { http_response_code(500); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); }
    echo '{"ok":false,"error":"server_error"}';
});

function cfg(): array {
    static $c = null;
    if ($c === null) {
        $file = __DIR__ . '/../_private/config.php';
        if (!is_file($file)) fail(500, 'not_configured');
        $c = require $file;
    }
    return $c;
}

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $c = cfg();
        $pdo = new PDO($c['db_dsn'], $c['db_user'], $c['db_pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        migrate($pdo);
    }
    return $pdo;
}

function migrate(PDO $pdo): void {
    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NOT NULL UNIQUE,
        phone VARCHAR(30) NOT NULL DEFAULT '',
        company VARCHAR(160) NOT NULL DEFAULT '',
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_login_at DATETIME NULL
    ) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    $pdo->exec("CREATE TABLE IF NOT EXISTS requests (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        ref VARCHAR(20) NULL UNIQUE,
        user_id INT UNSIGNED NULL,
        type VARCHAR(20) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'new',
        stage TINYINT UNSIGNED NOT NULL DEFAULT 0,
        progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
        title VARCHAR(200) NOT NULL DEFAULT '',
        name VARCHAR(120) NOT NULL DEFAULT '',
        company VARCHAR(160) NOT NULL DEFAULT '',
        phone VARCHAR(30) NOT NULL DEFAULT '',
        email VARCHAR(190) NOT NULL DEFAULT '',
        message TEXT NOT NULL,
        admin_note TEXT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX (user_id), INDEX (email), INDEX (status)
    ) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    $pdo->exec("CREATE TABLE IF NOT EXISTS request_updates (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        request_id INT UNSIGNED NOT NULL,
        text TEXT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX (request_id)
    ) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    $pdo->exec("CREATE TABLE IF NOT EXISTS reviews (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(80) NOT NULL DEFAULT '',
        city VARCHAR(60) NOT NULL DEFAULT '',
        service VARCHAR(80) NOT NULL DEFAULT '',
        stars TINYINT UNSIGNED NOT NULL DEFAULT 5,
        text TEXT NOT NULL,
        phone VARCHAR(30) NOT NULL DEFAULT '',
        status VARCHAR(12) NOT NULL DEFAULT 'pending',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        reviewed_at DATETIME NULL,
        request_id INT UNSIGNED NULL,
        verified TINYINT(1) NOT NULL DEFAULT 0,
        INDEX (status), UNIQUE KEY uniq_request (request_id)
    ) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    /* Added 2026-12: verified reviews from a private invite link (one review per request). */
    if (!$pdo->query("SHOW COLUMNS FROM reviews LIKE 'verified'")->fetch()) {
        $pdo->exec("ALTER TABLE reviews ADD request_id INT UNSIGNED NULL, ADD verified TINYINT(1) NOT NULL DEFAULT 0, ADD UNIQUE KEY uniq_request (request_id)");
    }
    /* Added 2026-12: an account only gets earlier requests after its email is confirmed.
       own_link=1: sent while logged in, or linked by the admin, so it shows before confirmation too. */
    if (!$pdo->query("SHOW COLUMNS FROM users LIKE 'email_verified_at'")->fetch()) {
        $pdo->exec("ALTER TABLE users ADD email_verified_at DATETIME NULL");
    }
    if (!$pdo->query("SHOW COLUMNS FROM requests LIKE 'own_link'")->fetch()) {
        $pdo->exec("ALTER TABLE requests ADD own_link TINYINT(1) NOT NULL DEFAULT 0");
    }
    $pdo->exec("CREATE TABLE IF NOT EXISTS email_verifications (
        token_hash CHAR(64) PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        expires_at DATETIME NOT NULL,
        INDEX (user_id)
    ) DEFAULT CHARSET=utf8mb4");
    $pdo->exec("CREATE TABLE IF NOT EXISTS password_resets (
        token_hash CHAR(64) PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        expires_at DATETIME NOT NULL
    ) DEFAULT CHARSET=utf8mb4");
    $pdo->exec("CREATE TABLE IF NOT EXISTS attempts (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        kind VARCHAR(20) NOT NULL,
        k VARCHAR(190) NOT NULL,
        at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX (kind, k, at)
    ) DEFAULT CHARSET=utf8mb4");
}

/* ---------- Review invite links ----------
   A private link per customer request: /?review=<request id>.<token>
   The token is an HMAC keyed by server-only config, so it can't be guessed or changed to another request.
   A review sent through it is marked verified and tied to the request (one review per request). */
function invite_token(int $reqId, string $created): string {
    $key = hash('sha256', 'review-invite|' . cfg()['db_pass'] . '|' . (cfg()['admin_setup_code'] ?? ''));
    return substr(hash_hmac('sha256', $reqId . '|' . $created, $key), 0, 32);
}
function invite_url(int $reqId, string $created): string {
    return rtrim(cfg()['site_url'] ?? 'https://azzain.co', '/') . '/?review=' . $reqId . '.' . invite_token($reqId, $created) . '#testimonials';
}
function invite_find(string $code): ?array { // null = wrong or missing link
    if (!preg_match('/^(\d{1,10})\.([0-9a-f]{32})$/', $code, $m)) return null;
    $st = db()->prepare("SELECT id,ref,name,title,type,created_at FROM requests WHERE id=?");
    $st->execute([(int)$m[1]]);
    $r = $st->fetch();
    if (!$r || !hash_equals(invite_token((int)$r['id'], $r['created_at']), $m[2])) return null;
    $st = db()->prepare("SELECT 1 FROM reviews WHERE request_id=?");
    $st->execute([(int)$r['id']]);
    $r['used'] = (bool)$st->fetchColumn();
    return $r;
}

/* ---------- HTTP helpers ---------- */
function out(array $data, int $code = 200): never {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('X-Robots-Tag: noindex');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(int $code, string $error): never { out(['ok' => false, 'error' => $error], $code); }

/* Every write must be JSON from our own site: blocks cross-site form posts (CSRF). */
function input(): array {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'method');
    $ct = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($ct, 'application/json') !== 0) fail(415, 'json_only');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = cfg()['site_origins'];
    if ($origin !== '' && !in_array($origin, $allowed, true)) { sec_log('csrf_blocked', ['origin' => mb_substr($origin, 0, 100)]); fail(403, 'origin'); }
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') { sec_log('csrf_blocked', ['fetch_site' => 'cross-site']); fail(403, 'origin'); }
    $raw = file_get_contents('php://input', false, null, 0, 65536);
    $d = json_decode($raw ?: '', true);
    if (!is_array($d)) fail(400, 'bad_json');
    return $d;
}
function str(array $d, string $k, int $max = 500): string {
    $v = isset($d[$k]) && is_scalar($d[$k]) ? trim((string)$d[$k]) : '';
    return mb_substr($v, 0, $max);
}
function client_ip(): string { return $_SERVER['REMOTE_ADDR'] ?? '0'; }

/* Simple rate limit: at most $max events of $kind for key $k within $minutes. */
function too_many(string $kind, string $k, int $max, int $minutes): bool {
    $st = db()->prepare("SELECT COUNT(*) FROM attempts WHERE kind=? AND k=? AND at > (NOW() - INTERVAL ? MINUTE)");
    $st->execute([$kind, $k, $minutes]);
    $hit = (int)$st->fetchColumn() >= $max;
    if ($hit) sec_log('rate_limited', ['kind' => $kind]);
    return $hit;
}
function note_attempt(string $kind, string $k): void {
    db()->prepare("INSERT INTO attempts (kind,k) VALUES (?,?)")->execute([$kind, $k]);
    if (random_int(1, 50) === 1) db()->exec("DELETE FROM attempts WHERE at < (NOW() - INTERVAL 2 DAY)");
}

/* ---------- sessions ---------- */
function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $secure = (($_SERVER['HTTPS'] ?? '') !== '' && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        || str_starts_with((string)(cfg()['site_url'] ?? ''), 'https://');
    session_name('azz_sess');
    session_set_cookie_params(['lifetime' => 60 * 60 * 24 * 14, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', (string)(60 * 60 * 24 * 14));
    $dir = __DIR__ . '/../_private/sessions';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    if (is_dir($dir) && is_writable($dir)) session_save_path($dir);
    session_start();
}
/* The session remembers which password it was opened with, so changing or resetting
   the password ends every other open session of the account. */
function pass_mark(string $hash): string { return hash('sha256', 'session|' . $hash); }
function login_session(int $uid): void {
    start_session(); session_regenerate_id(true);
    $st = db()->prepare("SELECT password_hash FROM users WHERE id=?"); $st->execute([$uid]);
    $_SESSION['uid'] = $uid; $_SESSION['pm'] = pass_mark((string)$st->fetchColumn());
}
function current_user(): ?array {
    start_session();
    if (empty($_SESSION['uid'])) return null;
    $st = db()->prepare("SELECT id,name,email,phone,company,role,created_at,email_verified_at,password_hash FROM users WHERE id=?");
    $st->execute([$_SESSION['uid']]);
    $u = $st->fetch();
    if (!$u || !hash_equals(pass_mark($u['password_hash']), (string)($_SESSION['pm'] ?? ''))) { $_SESSION = []; return null; }
    $u['email_verified'] = $u['email_verified_at'] !== null;
    unset($u['password_hash'], $u['email_verified_at']);
    $u['id'] = (int)$u['id'];
    return $u;
}
function require_user(): array { $u = current_user(); if (!$u) fail(401, 'login_required'); return $u; }
function require_admin(): array { $u = require_user(); if ($u['role'] !== 'admin') fail(403, 'admin_only'); return $u; }

function valid_email(string $e): bool { return (bool)filter_var($e, FILTER_VALIDATE_EMAIL) && mb_strlen($e) <= 190; }
function norm_phone(string $p): string { return preg_replace('/[^0-9+]/', '', $p) ?? ''; }

/* Attach earlier requests sent with this email, only if the account has confirmed the email is theirs. */
function link_requests(int $uid, string $email): void {
    db()->prepare("UPDATE requests SET user_id=? WHERE user_id IS NULL AND email=?
        AND EXISTS (SELECT 1 FROM users WHERE id=? AND email_verified_at IS NOT NULL)")->execute([$uid, strtolower($email), $uid]);
}
function mark_verified(int $uid): void {
    db()->prepare("UPDATE users SET email_verified_at=COALESCE(email_verified_at, NOW()) WHERE id=?")->execute([$uid]);
    db()->prepare("DELETE FROM email_verifications WHERE user_id=?")->execute([$uid]);
    $st = db()->prepare("SELECT email FROM users WHERE id=?"); $st->execute([$uid]);
    link_requests($uid, (string)$st->fetchColumn());
}
/* The message never includes the name typed at sign-up: anyone could type anything there. */
function send_verification(int $uid, string $email): bool {
    $token = bin2hex(random_bytes(32));
    db()->prepare("DELETE FROM email_verifications WHERE user_id=? OR expires_at < NOW()")->execute([$uid]);
    db()->prepare("INSERT INTO email_verifications (token_hash,user_id,expires_at) VALUES (?,?, NOW() + INTERVAL 24 HOUR)")
        ->execute([hash('sha256', $token), $uid]);
    $link = rtrim(cfg()['site_url'] ?? 'https://azzain.co', '/') . '/account#verify=' . $token;
    return send_mail($email, 'تأكيد البريد الإلكتروني - زينوفا',
        "مرحبًا،\n\nلتأكيد بريدك في حسابك على موقع زينوفا، افتح الرابط التالي وسجّل الدخول (صالح لمدة 24 ساعة):\n$link\n\nإذا لم تنشئ حسابًا لدينا، تجاهل هذه الرسالة.\n\nزينوفا");
}

function send_mail(string $to, string $subject, string $body): bool {
    $c = cfg();
    $from = $c['mail_from'] ?? 'info@azzain.co';
    $headers = "From: =?UTF-8?B?" . base64_encode($c['mail_from_name'] ?? 'الزين') . "?= <$from>\r\n"
        . "Reply-To: $from\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n";
    return @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers, '-f' . $from);
}
