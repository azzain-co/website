<?php
/* Receives Content-Security-Policy reports from browsers (Report-Only mode) and keeps a short summary
   in _private/logs/csp-YYYY-MM.log, so the policy can be checked before it is enforced.
   No database, no cookies. Size and rate are capped so it can't be used to fill the disk. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
$raw = (string)file_get_contents('php://input', false, null, 0, 8192);
$d = json_decode($raw, true);
$r = is_array($d) ? ($d['csp-report'] ?? $d[0]['body'] ?? $d) : null;
if (is_array($r)) {
    $dir = log_dir();
    $file = $dir ? "$dir/csp-" . gmdate('Y-m') . '.log' : null;
    if ($file && (!is_file($file) || filesize($file) < 2 * 1024 * 1024)) { // at most 2 MB a month
        $pick = fn($a, $b) => mb_substr((string)($r[$a] ?? $r[$b] ?? ''), 0, 200);
        $line = json_encode([
            't' => gmdate('c'),
            'page' => preg_replace('/[?#].*$/', '', $pick('document-uri', 'documentURL')),
            'directive' => $pick('effective-directive', 'effectiveDirective') ?: $pick('violated-directive', 'violatedDirective'),
            'blocked' => preg_replace('/[?#].*$/', '', $pick('blocked-uri', 'blockedURL')),
            'sample' => mb_substr((string)($r['script-sample'] ?? $r['sample'] ?? ''), 0, 60),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $new = !is_file($file);
        @file_put_contents($file, $line . "\n", FILE_APPEND | LOCK_EX);
        if ($new) @chmod($file, 0600);
    }
}
http_response_code(204);
