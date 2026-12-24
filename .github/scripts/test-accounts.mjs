/* Runs the real PHP API against a throwaway MySQL database in CI. Starts from the old tables to test the upgrade too. */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, rmSync } from "node:fs";
import assert from "node:assert/strict";

if (!process.env.CI) { console.error("CI only: this script creates _private/config.php and a test database."); process.exit(1); }
if (existsSync("_private/config.php")) throw new Error("_private/config.php already exists");
const DB = "zv_test", PORT = 8099, MAIL = "/tmp/zv-mail.txt", BASE = `http://127.0.0.1:${PORT}`;
const sql = (q, db = DB) => execFileSync("mysql", ["-uroot", "-proot", "-h127.0.0.1", "-N", ...(db ? [db] : []), "-e", q], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

sql(`DROP DATABASE IF EXISTS ${DB}; CREATE DATABASE ${DB} CHARACTER SET utf8mb4`, "");
sql(`CREATE TABLE users (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL DEFAULT '', company VARCHAR(160) NOT NULL DEFAULT '', password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, last_login_at DATETIME NULL);
  CREATE TABLE requests (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, ref VARCHAR(20) NULL UNIQUE, user_id INT UNSIGNED NULL, type VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new', stage TINYINT UNSIGNED NOT NULL DEFAULT 0, progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
  title VARCHAR(200) NOT NULL DEFAULT '', name VARCHAR(120) NOT NULL DEFAULT '', company VARCHAR(160) NOT NULL DEFAULT '', phone VARCHAR(30) NOT NULL DEFAULT '',
  email VARCHAR(190) NOT NULL DEFAULT '', message TEXT NOT NULL, admin_note TEXT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);`);
mkdirSync("_private", { recursive: true });
writeFileSync("_private/config.php", `<?php return ['db_dsn'=>'mysql:host=127.0.0.1;dbname=${DB};charset=utf8mb4','db_user'=>'root','db_pass'=>'root','site_origins'=>['${BASE}'],'site_url'=>'${BASE}','admin_setup_code'=>'ci-setup'];`);
writeFileSync(MAIL, "");
const php = spawn("php", ["-d", `sendmail_path=sh -c 'cat >> ${MAIL}'`, "-S", `127.0.0.1:${PORT}`], { stdio: ["ignore", "ignore", "pipe"] });
let log = ""; php.stderr.on("data", (d) => (log += d));

class Client {
  cookie = "";
  async call(path, body, extra = {}) {
    const r = await fetch(`${BASE}/api/${path}`, { method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json", ...(this.cookie && { Cookie: this.cookie }), ...extra }, body: body === undefined ? undefined : JSON.stringify(body) });
    for (const c of r.headers.getSetCookie()) if (c.startsWith("azz_sess=")) this.cookie = c.split(";")[0];
    const text = await r.text();
    try { return { http: r.status, ...JSON.parse(text) }; } catch { throw new Error(`${path}: ${r.status} ${text.slice(0, 400)}`); }
  }
  async titles() { const r = await this.call("requests.php?a=mine"); assert.equal(r.ok, true); return r.requests.map((x) => x.title).sort(); }
}
const lastToken = (re) => { const m = [...readFileSync(MAIL, "utf8").matchAll(re)]; assert.ok(m.length, "no email was sent"); return m.at(-1)[1]; };
const verifyToken = () => lastToken(/#verify=([0-9a-f]{64})/g), resetToken = () => lastToken(/\/reset#([0-9a-f]{64})/g);
const request = (c, email, title) => c.call("requests.php?a=create", { type: "quote", email, phone: "0500000000", title, message: "m" });
const reg = (c, email, extra = {}) => { sql("DELETE FROM attempts"); return c.call("auth.php?a=register", { name: "T", email, password: "password-1", ...extra }); };
const test = async (name, fn) => { await fn(); console.log("✓ " + name); };

try {
  for (let i = 0; ; i++) { try { await fetch(BASE + "/robots.txt"); break; } catch (e) { if (i > 50) throw e; await new Promise((r) => setTimeout(r, 100)); } }
  const anon = new Client(), attacker = new Client(), victim = new Client(), V = "victim@example.com";

  await test("old tables are upgraded", async () => { assert.equal((await request(anon, V, "secret")).ok, true);
    assert.match(sql("SHOW COLUMNS FROM users LIKE 'email_verified_at'"), /datetime/); });
  await test("signing up with someone else's email shows none of their requests", async () => {
    const r = await reg(attacker, V); assert.equal(r.user.email_verified, false); assert.equal("password_hash" in r.user, false);
    assert.deepEqual(await attacker.titles(), []);
    await attacker.call("auth.php?a=login", { email: V, password: "password-1" });
    assert.deepEqual(await attacker.titles(), []); });
  await test("a later request from the real owner stays hidden too", async () => { await request(anon, V, "secret2"); assert.deepEqual(await attacker.titles(), []); });
  await test("requests linked before this fix are hidden until confirmation", async () => {
    sql(`UPDATE requests SET user_id=(SELECT id FROM users WHERE email='${V}') WHERE title='secret'`);
    assert.deepEqual(await attacker.titles(), []); });
  await test("the link does nothing without login, in another account, or with a wrong code", async () => {
    const token = verifyToken();
    assert.equal((await anon.call("auth.php?a=verify", { token })).http, 401);
    const other = new Client(); await reg(other, "other@example.com");
    assert.equal((await other.call("auth.php?a=verify", { token })).error, "invalid_verify");
    assert.equal((await attacker.call("auth.php?a=verify", { token: "0".repeat(64) })).error, "invalid_verify"); });
  await test("the owner recovers the account by password reset, and the other session ends", async () => {
    await victim.call("auth.php?a=forgot", { email: V });
    assert.equal((await victim.call("auth.php?a=reset", { token: resetToken(), password: "password-2" })).ok, true);
    assert.equal((await attacker.call("auth.php?a=me")).user, null);
    assert.equal((await attacker.call("requests.php?a=mine")).http, 401);
    assert.equal((await victim.call("auth.php?a=login", { email: V, password: "password-2" })).user.email_verified, true);
    assert.deepEqual(await victim.titles(), ["secret", "secret2"]); });

  const c = new Client(), E = "new@example.com";
  await test("own requests show before confirmation, earlier ones after it", async () => {
    await request(anon, E, "before"); await reg(c, E); await request(c, E, "mine");
    assert.deepEqual(await c.titles(), ["mine"]);
    const token = verifyToken();
    assert.equal((await c.call("auth.php?a=verify", { token })).user.email_verified, true);
    assert.deepEqual(await c.titles(), ["before", "mine"]);
    assert.equal((await c.call("auth.php?a=verify", { token })).error, "invalid_verify"); });
  await test("an expired link is refused and a new one works, with a send limit", async () => {
    const x = new Client(); await reg(x, "late@example.com");
    const old = verifyToken(); sql("UPDATE email_verifications SET expires_at = NOW() - INTERVAL 1 MINUTE");
    assert.equal((await x.call("auth.php?a=verify", { token: old })).error, "invalid_verify");
    assert.equal((await x.call("auth.php?a=resend_verify", {})).ok, true);
    const fresh = verifyToken(); assert.notEqual(fresh, old);
    assert.equal((await x.call("auth.php?a=resend_verify", {})).ok, true); // 3 an hour, counting the sign-up email
    assert.equal((await x.call("auth.php?a=resend_verify", {})).error, "too_many");
    assert.equal((await x.call("auth.php?a=verify", { token: verifyToken() })).ok, true); });
  await test("changing the password keeps this session and ends the others", async () => {
    const second = new Client(); await second.call("auth.php?a=login", { email: E, password: "password-1" });
    assert.equal((await c.call("auth.php?a=password", { current: "password-1", new: "password-3" })).ok, true);
    assert.ok((await c.call("auth.php?a=me")).user); assert.equal((await second.call("auth.php?a=me")).user, null); });
  await test("the admin can still add and link projects", async () => {
    const adm = new Client(); assert.equal((await reg(adm, "admin@example.com", { setup: "ci-setup" })).user.role, "admin");
    const u = new Client(); await reg(u, "client@example.com");
    const s = { status: "in_progress", stage: 1, progress: 10, link_email: "client@example.com" };
    assert.equal((await adm.call("admin.php?a=save", { ...s, id: 0, title: "by admin", phone: "0500000001", message: "m" })).ok, true);
    await request(anon, "", "phone only"); const id = Number(sql("SELECT id FROM requests WHERE title='phone only'"));
    assert.equal((await adm.call("admin.php?a=save", { ...s, id, title: "linked" })).ok, true);
    assert.deepEqual(await u.titles(), ["by admin", "linked"]); });

  /* Security hardening (docs/SECURITY-STANDARD.md) */
  await test("cross-site and foreign-origin writes are refused (CSRF)", async () => {
    const x = new Client();
    assert.equal((await x.call("requests.php?a=create", { phone: "0511111111", message: "m" }, { "Sec-Fetch-Site": "cross-site" })).http, 403);
    assert.equal((await x.call("requests.php?a=create", { phone: "0511111111", message: "m" }, { Origin: "https://evil.example" })).http, 403);
    assert.equal((await x.call("requests.php?a=create", { phone: "0511111111", message: "m" }, { "Sec-Fetch-Site": "same-origin" })).ok, true); });
  await test("the same phone can't flood the request form", async () => {
    sql("DELETE FROM attempts"); const x = new Client(), body = { phone: "0522222222", message: "spam" };
    for (let i = 0; i < 5; i++) assert.equal((await x.call("requests.php?a=create", body)).ok, true);
    assert.equal((await x.call("requests.php?a=create", body)).error, "too_many");
    assert.equal((await x.call("requests.php?a=create", { ...body, phone: "0533333333" })).ok, true); sql("DELETE FROM attempts"); });
  await test("unexpected errors give a short answer, details go to the server log only", async () => {
    sql("ALTER TABLE reviews RENAME COLUMN text TO text_off");
    try {
      const r = await new Client().call("reviews.php?a=list");
      assert.equal(r.http, 500); assert.equal(r.error, "server_error"); assert.equal(Object.keys(r).join(), "http,ok,error");
    } finally { sql("ALTER TABLE reviews RENAME COLUMN text_off TO text"); }
    assert.match(readFileSync(`_private/logs/errors-${new Date().toISOString().slice(0, 7)}.log`, "utf8"), /"ev":"error"/); });
  await test("security events are logged without passwords", async () => {
    sql("DELETE FROM attempts"); await new Client().call("auth.php?a=login", { email: "admin@example.com", password: "wrong-secret-pw" });
    const sec = readFileSync(`_private/logs/security-${new Date().toISOString().slice(0, 7)}.log`, "utf8");
    assert.match(sec, /"ev":"login_failed"/); assert.match(sec, /"ev":"csrf_blocked"/); assert.match(sec, /ad\*\*\*@example\.com/);
    assert.doesNotMatch(sec, /wrong-secret-pw|admin@example\.com/);
    assert.match(readFileSync(`_private/logs/audit-${new Date().toISOString().slice(0, 7)}.log`, "utf8"), /"ev":"admin_save_request"/); });
  await test("the reset email never repeats the name typed at sign-up", async () => {
    const x = new Client(); await reg(x, "named@example.com", { name: "Click evil.example now" });
    await x.call("auth.php?a=forgot", { email: "named@example.com" });
    assert.doesNotMatch(readFileSync(MAIL, "utf8").split("/reset#").at(-2) ?? "", /evil\.example/); });
  await test("CSP reports are accepted and stored", async () => {
    const r = await fetch(`${BASE}/api/csp-report.php`, { method: "POST", headers: { "Content-Type": "application/csp-report" },
      body: JSON.stringify({ "csp-report": { "document-uri": "https://azzain.co/x?secret=1", "effective-directive": "script-src-elem", "blocked-uri": "https://evil.example/a.js" } }) });
    assert.equal(r.status, 204); assert.equal((await fetch(`${BASE}/api/csp-report.php`)).status, 405);
    const log = readFileSync(`_private/logs/csp-${new Date().toISOString().slice(0, 7)}.log`, "utf8");
    assert.match(log, /evil\.example\/a\.js/); assert.doesNotMatch(log, /secret=1/);
    for (const f of readdirSync("_private/logs")) assert.equal(statSync(`_private/logs/${f}`).mode & 0o777, 0o600, `${f} must be readable by the owner only`); });
  assert.doesNotMatch(log, /PHP (Warning|Fatal|Deprecated|Notice)/);
} catch (e) { console.error(log.split("\n").filter((l) => /PHP /.test(l)).join("\n")); throw e; }
finally { php.kill(); rmSync("_private/config.php", { force: true }); rmSync("_private/sessions", { recursive: true, force: true }); rmSync("_private/logs", { recursive: true, force: true }); }
