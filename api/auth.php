<?php
/* Accounts: register, login, logout, current user, profile, password reset. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$a = $_GET['a'] ?? '';

if ($a === 'me') {
    out(['ok' => true, 'user' => current_user()]);
}

if ($a === 'register') {
    $d = input();
    $name = str($d, 'name', 120); $email = strtolower(str($d, 'email', 190));
    $phone = norm_phone(str($d, 'phone', 30)); $company = str($d, 'company', 160);
    $pass = isset($d['password']) && is_string($d['password']) ? $d['password'] : '';
    if ($name === '' || !valid_email($email)) fail(422, 'invalid_input');
    if (mb_strlen($pass) < 8 || mb_strlen($pass) > 200) fail(422, 'weak_password');
    if (too_many('register', client_ip(), 5, 60)) fail(429, 'too_many');
    note_attempt('register', client_ip());
    $st = db()->prepare("SELECT 1 FROM users WHERE email=?"); $st->execute([$email]);
    if ($st->fetchColumn()) fail(409, 'email_taken');
    $role = 'customer';
    /* First admin: only with the one-time setup code from the server config, and only while no admin exists. */
    $setup = str($d, 'setup', 100); $code = (string)(cfg()['admin_setup_code'] ?? '');
    if ($setup !== '' && $code !== '' && hash_equals($code, $setup)
        && !db()->query("SELECT 1 FROM users WHERE role='admin' LIMIT 1")->fetchColumn()) $role = 'admin';
    db()->prepare("INSERT INTO users (name,email,phone,company,password_hash,role) VALUES (?,?,?,?,?,?)")
        ->execute([$name, $email, $phone, $company, password_hash($pass, PASSWORD_DEFAULT), $role]);
    $uid = (int)db()->lastInsertId();
    sec_log('register', ['uid' => $uid, 'role' => $role]);
    if ($role === 'admin') alert_owner('إنشاء حساب إدارة', "تم إنشاء حساب إدارة جديد (رقم $uid) باستخدام رمز الإعداد.");
    note_attempt('verify_send', (string)$uid);
    send_verification($uid, $email);
    login_session($uid);
    out(['ok' => true, 'user' => current_user()]);
}

if ($a === 'login') {
    $d = input();
    $email = strtolower(str($d, 'email', 190));
    $pass = isset($d['password']) && is_string($d['password']) ? $d['password'] : '';
    /* Lockout: 3 wrong passwords for one email (or 20 from one device) = 15 minutes without login.
       A correct login or a password reset clears that email's counter. */
    if (too_many('login_ip', client_ip(), 20, 15) || too_many('login_email', $email, 3, 15)) {
        sec_log('login_locked', ['email' => mask_email($email)]);
        $st = db()->prepare("SELECT 1 FROM users WHERE email=? AND role='admin'"); $st->execute([$email]);
        if ($st->fetchColumn()) alert_owner('محاولات دخول خاطئة على حساب إدارة', "تم إيقاف الدخول مؤقتًا لحساب إدارة بعد محاولات كلمة مرور خاطئة متكررة.");
        fail(429, 'login_locked');
    }
    $st = db()->prepare("SELECT id,email,password_hash FROM users WHERE email=?"); $st->execute([$email]);
    $u = $st->fetch();
    if (!$u || !password_verify($pass, $u['password_hash'])) {
        note_attempt('login_ip', client_ip()); note_attempt('login_email', $email);
        sec_log('login_failed', ['email' => mask_email($email)]);
        fail(401, 'wrong_credentials');
    }
    if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) {
        db()->prepare("UPDATE users SET password_hash=? WHERE id=?")->execute([password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
    }
    db()->prepare("DELETE FROM attempts WHERE kind='login_email' AND k=?")->execute([$email]);
    db()->prepare("UPDATE users SET last_login_at=NOW() WHERE id=?")->execute([$u['id']]);
    link_requests((int)$u['id'], $u['email']);
    login_session((int)$u['id']);
    sec_log('login_ok', ['uid' => (int)$u['id']]);
    $st = db()->prepare("SELECT role FROM users WHERE id=?"); $st->execute([$u['id']]);
    if ($st->fetchColumn() === 'admin') alert_owner('دخول إلى لوحة الإدارة', "تم تسجيل الدخول إلى حساب إدارة (رقم {$u['id']}).");
    out(['ok' => true, 'user' => current_user()]);
}

/* Confirm the email. The link works only inside the same account: otherwise someone could sign up
   with another person's email and wait for them to open the link. */
if ($a === 'verify') {
    $u = require_user(); $d = input();
    if (too_many('verify', client_ip(), 20, 60)) fail(429, 'too_many');
    note_attempt('verify', client_ip());
    $st = db()->prepare("SELECT 1 FROM email_verifications WHERE token_hash=? AND user_id=? AND expires_at > NOW()");
    $st->execute([hash('sha256', str($d, 'token', 100)), $u['id']]);
    if (!$st->fetchColumn()) fail(400, 'invalid_verify');
    mark_verified($u['id']);
    out(['ok' => true, 'user' => current_user()]);
}

if ($a === 'resend_verify') {
    $u = require_user(); input();
    if ($u['email_verified']) out(['ok' => true]);
    if (too_many('verify_send', (string)$u['id'], 3, 60)) fail(429, 'too_many');
    note_attempt('verify_send', (string)$u['id']);
    if (!send_verification($u['id'], $u['email'])) fail(500, 'mail_failed');
    out(['ok' => true]);
}

if ($a === 'logout') {
    input(); start_session();
    $_SESSION = [];
    $p = session_get_cookie_params();
    setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Lax']);
    session_destroy();
    out(['ok' => true]);
}

if ($a === 'profile') {
    $u = require_user(); $d = input();
    $name = str($d, 'name', 120); if ($name === '') fail(422, 'invalid_input');
    db()->prepare("UPDATE users SET name=?, phone=?, company=? WHERE id=?")
        ->execute([$name, norm_phone(str($d, 'phone', 30)), str($d, 'company', 160), $u['id']]);
    out(['ok' => true, 'user' => current_user()]);
}

if ($a === 'password') {
    $u = require_user(); $d = input();
    $cur = is_string($d['current'] ?? null) ? $d['current'] : ''; $new = is_string($d['new'] ?? null) ? $d['new'] : '';
    $st = db()->prepare("SELECT password_hash FROM users WHERE id=?"); $st->execute([$u['id']]);
    if (!password_verify($cur, (string)$st->fetchColumn())) fail(401, 'wrong_credentials');
    if (mb_strlen($new) < 8 || mb_strlen($new) > 200) fail(422, 'weak_password');
    db()->prepare("UPDATE users SET password_hash=? WHERE id=?")->execute([password_hash($new, PASSWORD_DEFAULT), $u['id']]);
    login_session($u['id']);
    sec_log('password_changed', ['uid' => $u['id']]);
    out(['ok' => true]);
}

if ($a === 'forgot') {
    $d = input(); $email = strtolower(str($d, 'email', 190));
    if (too_many('forgot', client_ip(), 5, 60)) fail(429, 'too_many');
    note_attempt('forgot', client_ip());
    $st = db()->prepare("SELECT id FROM users WHERE email=?"); $st->execute([$email]);
    if ($u = $st->fetch()) {
        $token = bin2hex(random_bytes(32));
        db()->prepare("DELETE FROM password_resets WHERE user_id=? OR expires_at < NOW()")->execute([$u['id']]);
        db()->prepare("INSERT INTO password_resets (token_hash,user_id,expires_at) VALUES (?,?, NOW() + INTERVAL 1 HOUR)")
            ->execute([hash('sha256', $token), $u['id']]);
        $link = rtrim(cfg()['site_url'], '/') . '/reset.html#' . $token;
        send_mail($email, 'إعادة تعيين كلمة المرور - الزين',
            "مرحبًا،\n\nلإعادة تعيين كلمة المرور افتح الرابط التالي (صالح لمدة ساعة):\n$link\n\nإذا لم تطلب ذلك، تجاهل هذه الرسالة.\n\nالزين");
    }
    out(['ok' => true]); // same answer whether or not the email exists
}

if ($a === 'reset') {
    $d = input();
    $token = str($d, 'token', 100); $pass = is_string($d['password'] ?? null) ? $d['password'] : '';
    if (mb_strlen($pass) < 8 || mb_strlen($pass) > 200) fail(422, 'weak_password');
    if (too_many('reset', client_ip(), 10, 60)) fail(429, 'too_many');
    note_attempt('reset', client_ip());
    $st = db()->prepare("SELECT user_id FROM password_resets WHERE token_hash=? AND expires_at > NOW()");
    $st->execute([hash('sha256', $token)]);
    $uid = $st->fetchColumn();
    if (!$uid) fail(400, 'invalid_token');
    db()->prepare("UPDATE users SET password_hash=? WHERE id=?")->execute([password_hash($pass, PASSWORD_DEFAULT), $uid]);
    db()->prepare("DELETE FROM password_resets WHERE user_id=?")->execute([$uid]);
    mark_verified((int)$uid); // the reset link was opened from this mailbox
    sec_log('password_reset', ['uid' => (int)$uid]);
    $st = db()->prepare("SELECT email FROM users WHERE id=?"); $st->execute([$uid]);
    db()->prepare("DELETE FROM attempts WHERE kind='login_email' AND k=?")->execute([(string)$st->fetchColumn()]);
    out(['ok' => true]);
}

fail(404, 'unknown_action');
