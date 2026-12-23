<?php
/* Admin dashboard API: all requests, status/stage updates, customers, review moderation. Admins only. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$me = require_admin();
$a = $_GET['a'] ?? '';

if ($a === 'list') {
    $where = []; $args = [];
    $status = (string)($_GET['status'] ?? '');
    if ($status !== '' && in_array($status, STATUSES, true)) { $where[] = 'r.status=?'; $args[] = $status; }
    $q = trim((string)($_GET['q'] ?? ''));
    if ($q !== '') { $where[] = '(r.name LIKE ? OR r.company LIKE ? OR r.phone LIKE ? OR r.email LIKE ? OR r.ref LIKE ? OR r.message LIKE ?)'; array_push($args, ...array_fill(0, 6, '%' . $q . '%')); }
    $sql = "SELECT r.*, u.name AS account_name FROM requests r LEFT JOIN users u ON u.id=r.user_id"
        . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . " ORDER BY r.created_at DESC LIMIT 300";
    $st = db()->prepare($sql); $st->execute($args);
    $counts = db()->query("SELECT status, COUNT(*) c FROM requests GROUP BY status")->fetchAll(PDO::FETCH_KEY_PAIR);
    out(['ok' => true, 'requests' => $st->fetchAll(), 'counts' => $counts]);
}

if ($a === 'get') {
    $id = (int)($_GET['id'] ?? 0);
    $st = db()->prepare("SELECT r.*, u.name AS account_name, u.email AS account_email FROM requests r LEFT JOIN users u ON u.id=r.user_id WHERE r.id=?");
    $st->execute([$id]); $r = $st->fetch(); if (!$r) fail(404, 'not_found');
    $st = db()->prepare("SELECT id,text,created_at FROM request_updates WHERE request_id=? ORDER BY created_at, id"); $st->execute([$id]);
    $r['updates'] = $st->fetchAll();
    out(['ok' => true, 'request' => $r]);
}

if ($a === 'save') {
    $d = input();
    $id = (int)($d['id'] ?? 0);
    $status = str($d, 'status', 20); if (!in_array($status, STATUSES, true)) fail(422, 'bad_status');
    $stage = max(0, min(STAGES_COUNT - 1, (int)($d['stage'] ?? 0)));
    $progress = max(0, min(100, (int)($d['progress'] ?? 0)));
    $ref = strtoupper(str($d, 'ref', 20)); $ref = $ref === '' ? null : $ref;
    if ($ref !== null && !preg_match('/^[A-Z0-9-]{3,20}$/', $ref)) fail(422, 'bad_ref');
    $fields = [$status, $stage, $progress, $ref, str($d, 'title', 200), str($d, 'admin_note', 4000)];
    $email = strtolower(str($d, 'link_email', 190)); $uid = null;
    if ($email !== '') {
        $st = db()->prepare("SELECT id FROM users WHERE email=?"); $st->execute([$email]);
        $uid = $st->fetchColumn(); if (!$uid) fail(404, 'no_such_user');
    }
    try {
        if ($id > 0) {
            db()->prepare("UPDATE requests SET status=?, stage=?, progress=?, ref=?, title=?, admin_note=?" . ($uid ? ", own_link=1, user_id=" . (int)$uid : "") . " WHERE id=?")
                ->execute([...$fields, $id]);
        } else { // new project entered by the admin
            $phone = norm_phone(str($d, 'phone', 30));
            db()->prepare("INSERT INTO requests (status,stage,progress,ref,title,admin_note,user_id,own_link,type,name,company,phone,email,message) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
                ->execute([...$fields, $uid ?: null, $uid ? 1 : 0, 'other', str($d, 'name', 120), str($d, 'company', 160), $phone, $email, str($d, 'message', 4000) ?: 'مشروع مضاف من لوحة التحكم']);
            $id = (int)db()->lastInsertId();
        }
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') fail(409, 'ref_taken');
        throw $e;
    }
    sec_log('admin_save_request', ['admin' => $me['id'], 'id' => $id, 'status' => $status, 'linked_user' => $uid ? (int)$uid : null], 'audit');
    out(['ok' => true, 'id' => $id]);
}

if ($a === 'add_update') {
    $d = input(); $id = (int)($d['id'] ?? 0); $text = str($d, 'text', 1000);
    if ($text === '') fail(422, 'invalid_input');
    db()->prepare("INSERT INTO request_updates (request_id,text) VALUES (?,?)")->execute([$id, $text]);
    db()->prepare("UPDATE requests SET updated_at=NOW() WHERE id=?")->execute([$id]);
    out(['ok' => true]);
}

if ($a === 'delete_update') {
    $d = input();
    db()->prepare("DELETE FROM request_updates WHERE id=? AND request_id=?")->execute([(int)($d['update_id'] ?? 0), (int)($d['id'] ?? 0)]);
    sec_log('admin_delete_update', ['admin' => $me['id'], 'request' => (int)($d['id'] ?? 0)], 'audit');
    out(['ok' => true]);
}

if ($a === 'users') {
    $rows = db()->query("SELECT u.id,u.name,u.email,u.phone,u.company,u.role,u.created_at,u.last_login_at,
        (SELECT COUNT(*) FROM requests r WHERE r.user_id=u.id) AS requests FROM users u ORDER BY u.created_at DESC LIMIT 500")->fetchAll();
    out(['ok' => true, 'users' => $rows]);
}

if ($a === 'set_role') {
    $d = input(); $id = (int)($d['id'] ?? 0); $role = str($d, 'role', 20);
    if (!in_array($role, ['customer', 'admin'], true)) fail(422, 'bad_role');
    if ($id === $me['id'] && $role !== 'admin') fail(422, 'cannot_demote_self');
    db()->prepare("UPDATE users SET role=? WHERE id=?")->execute([$role, $id]);
    sec_log('admin_set_role', ['admin' => $me['id'], 'user' => $id, 'role' => $role], 'audit');
    sec_log('admin_set_role', ['admin' => $me['id'], 'user' => $id, 'role' => $role]);
    if ($role === 'admin') alert_owner('صلاحية إدارة جديدة', "تم منح صلاحية الإدارة للحساب رقم $id بواسطة الحساب رقم {$me['id']}.");
    out(['ok' => true]);
}

if ($a === 'reviews') {
    $status = (string)($_GET['status'] ?? 'pending');
    $args = [];
    $sql = "SELECT v.id,v.name,v.city,v.service,v.stars,v.text,v.phone,v.status,v.created_at,v.reviewed_at,v.verified,v.request_id,r.ref AS request_ref
        FROM reviews v LEFT JOIN requests r ON r.id=v.request_id";
    if (in_array($status, REVIEW_STATUSES, true)) { $sql .= " WHERE v.status=?"; $args[] = $status; }
    $st = db()->prepare($sql . " ORDER BY v.created_at DESC LIMIT 300"); $st->execute($args);
    $counts = db()->query("SELECT status, COUNT(*) c FROM reviews GROUP BY status")->fetchAll(PDO::FETCH_KEY_PAIR);
    out(['ok' => true, 'reviews' => $st->fetchAll(), 'counts' => $counts]);
}

if ($a === 'review_invite') { // private review link for one request, to send to that customer
    $st = db()->prepare("SELECT id,created_at FROM requests WHERE id=?");
    $st->execute([(int)($_GET['id'] ?? 0)]); $r = $st->fetch(); if (!$r) fail(404, 'not_found');
    $st = db()->prepare("SELECT 1 FROM reviews WHERE request_id=?"); $st->execute([(int)$r['id']]);
    out(['ok' => true, 'url' => invite_url((int)$r['id'], $r['created_at']), 'used' => (bool)$st->fetchColumn()]);
}

if ($a === 'review_set') {
    $d = input(); $id = (int)($d['id'] ?? 0); $status = str($d, 'status', 12);
    if (!in_array($status, REVIEW_STATUSES, true)) fail(422, 'bad_status');
    db()->prepare("UPDATE reviews SET status=?, reviewed_at=NOW() WHERE id=?")->execute([$status, $id]);
    sec_log('admin_review_set', ['admin' => $me['id'], 'review' => $id, 'status' => $status], 'audit');
    out(['ok' => true]);
}

if ($a === 'review_delete') {
    $d = input();
    db()->prepare("DELETE FROM reviews WHERE id=?")->execute([(int)($d['id'] ?? 0)]);
    sec_log('admin_review_delete', ['admin' => $me['id'], 'review' => (int)($d['id'] ?? 0)], 'audit');
    out(['ok' => true]);
}

fail(404, 'unknown_action');
