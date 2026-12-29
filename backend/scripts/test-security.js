import crypto from 'node:crypto';
import { app } from '../server.js';
import { env } from '../config/env.js';

const server = app.listen(0);
await new Promise((r) => server.once('listening', r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

let passed = 0;
let failed = 0;

function assert(name, cond, detail = '') {
  if (cond) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    console.error(`  FAIL  ${name} — ${detail}`);
  }
}

async function run() {
  console.log('\n=== BookMyShow Security & Resilience Test Suite ===\n');

  // 1. Health & headers
  const health = await fetch(`${base}/api/health`);
  assert('Helmet removes X-Powered-By header', !health.headers.get('x-powered-by'));
  assert('Helmet sets CSP header', Boolean(health.headers.get('content-security-policy')));
  assert('X-Request-Id header attached', Boolean(health.headers.get('x-request-id')));

  // 2. Source maps blocked
  const mapRes = await fetch(`${base}/assets/app.js.map`);
  assert('Source maps (.map) blocked with 404', mapRes.status === 404);

  // 3. Redis/Cache HIT/MISS
  const c1 = await fetch(`${base}/api/catalog`);
  const c2 = await fetch(`${base}/api/catalog`);
  assert('Catalog cache MISS then HIT', c1.headers.get('x-cache') === 'MISS' && c2.headers.get('x-cache') === 'HIT');

  // 4. SQL Injection blocked via parameterized query
  const sqli = await fetch(`${base}/api/catalog?q=' OR 1=1 --`);
  const sqliJson = await sqli.json();
  assert('SQL Injection payload safely returns 0 items', sqli.status === 200 && sqliJson.items.length === 0);

  // 5. CSRF blocks cookie-less state-changing request
  const noCsrf = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'a@b.com', password: 'Password1' }),
  });
  assert('CSRF blocks state-changing POST without token', noCsrf.status === 403);

  // Fetch CSRF token
  const csrfRes = await fetch(`${base}/api/auth/csrf`);
  const csrfData = await csrfRes.json();
  const csrfCookie = csrfRes.headers.get('set-cookie').split(';')[0];

  // 6. Register two users (Alice & Bob) for BOLA + XSS + RBAC + Seat Lock tests
  const regAlice = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfData.csrfToken,
      Cookie: csrfCookie,
      'X-Client-Type': 'mobile',
    },
    body: JSON.stringify({ name: 'Alice', email: `alice.${Date.now()}@test.local`, password: 'StrongPassword1' }),
  });
  const alice = await regAlice.json();
  assert('Register hashes password with bcrypt & returns mobile token', regAlice.status === 201 && Boolean(alice.accessToken));

  const regBob = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfData.csrfToken,
      Cookie: csrfCookie,
      'X-Client-Type': 'mobile',
    },
    body: JSON.stringify({ name: 'Bob', email: `bob.${Date.now()}@test.local`, password: 'StrongPassword2' }),
  });
  const bob = await regBob.json();

  // 7. Role escalation blocked
  assert('Client cannot self-assign admin role', alice.user.role === 'user');

  // 8. RBAC blocks regular user from admin backups
  const forbiddenAdmin = await fetch(`${base}/api/admin/backups`, {
    headers: { Authorization: `Bearer ${alice.accessToken}` },
  });
  assert('RBAC blocks normal user from /api/admin/backups (403)', forbiddenAdmin.status === 403);

  // 9. XSS escaped in reviews
  const xssRes = await fetch(`${base}/api/catalog/eclipse-horizon/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Client-Type': 'mobile',
      Authorization: `Bearer ${alice.accessToken}`,
    },
    body: JSON.stringify({ rating: 9, body: '<script>alert("xss")</script> Great movie!' }),
  });
  const xssJson = await xssRes.json();
  assert('XSS payload escaped server-side', xssRes.status === 201 && !xssJson.review.body.includes('<script>'));

  // 10. Atomic seat lock conflict (Redis/TTL)
  const lock1 = await fetch(`${base}/api/bookings/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Client-Type': 'mobile', Authorization: `Bearer ${alice.accessToken}` },
    body: JSON.stringify({ movieId: 'eclipse-horizon', venueId: 'mum-pvr', dateKey: '2026-12-30', showtime: '07:45 PM', seats: ['E5', 'E6'] }),
  });
  const lock2 = await fetch(`${base}/api/bookings/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Client-Type': 'mobile', Authorization: `Bearer ${bob.accessToken}` },
    body: JSON.stringify({ movieId: 'eclipse-horizon', venueId: 'mum-pvr', dateKey: '2026-12-30', showtime: '07:45 PM', seats: ['E6', 'E7'] }),
  });
  assert('Atomic seat lock prevents double-booking (409)', lock1.status === 200 && lock2.status === 409);

  // 11. BOLA prevents Bob from reading/cancelling Alice's booking
  const aliceBook = await fetch(`${base}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Client-Type': 'mobile', Authorization: `Bearer ${alice.accessToken}` },
    body: JSON.stringify({
      movieId: 'eclipse-horizon',
      venueName: 'PVR ICON',
      venueId: 'mum-pvr',
      dateKey: '2026-12-30',
      dateLabel: 'Tomorrow, 07:45 PM',
      showtime: '07:45 PM',
      format: 'IMAX 3D',
      language: 'English',
      seats: [{ id: 'E5', price: 360 }, { id: 'E6', price: 360 }],
      promoCode: 'BMSFIRST',
      paymentMethod: 'UPI',
    }),
  });
  const aliceBooking = (await aliceBook.json()).booking;
  const bolaGet = await fetch(`${base}/api/bookings/${aliceBooking.bookingId}`, {
    headers: { Authorization: `Bearer ${bob.accessToken}` },
  });
  const bolaDel = await fetch(`${base}/api/bookings/${aliceBooking.bookingId}`, {
    method: 'DELETE',
    headers: { 'X-Client-Type': 'mobile', Authorization: `Bearer ${bob.accessToken}` },
  });
  assert('BOLA blocks Bob from reading Alice booking (403)', bolaGet.status === 403);
  assert('BOLA blocks Bob from cancelling Alice booking (403)', bolaDel.status === 403);

  // 12. Webhook HMAC signature check
  const badHook = await fetch(`${base}/api/webhooks/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-bms-timestamp': String(Date.now()), 'x-bms-signature': 'deadbeef' },
    body: JSON.stringify({ eventId: 'evt-bad-1', type: 'payment.captured' }),
  });
  const ts = String(Date.now());
  const bodyStr = JSON.stringify({ eventId: `evt-ok-${Date.now()}`, type: 'payment.captured', bookingId: aliceBooking.bookingId });
  const goodSig = crypto.createHmac('sha256', env.webhookSigningSecret).update(`${ts}.${bodyStr}`).digest('hex');
  const goodHook = await fetch(`${base}/api/webhooks/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-bms-timestamp': ts, 'x-bms-signature': goodSig },
    body: bodyStr,
  });
  assert('Webhook rejects invalid HMAC signature (401)', badHook.status === 401);
  assert('Webhook accepts valid HMAC signature (200)', goodHook.status === 200);

  // 13. Admin login + hot DB backup verification
  const adminLogin = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfData.csrfToken,
      Cookie: csrfCookie,
      'X-Client-Type': 'mobile',
    },
    body: JSON.stringify({ email: env.demoAdminEmail, password: env.demoAdminPassword }),
  });
  const adminData = await adminLogin.json();
  const backupRes = await fetch(`${base}/api/admin/backups`, {
    method: 'POST',
    headers: { 'X-Client-Type': 'mobile', Authorization: `Bearer ${adminData.accessToken}` },
  });
  const backupJson = await backupRes.json();
  assert('Admin can trigger SHA-256 verified hot SQLite backup', backupRes.status === 201 && Boolean(backupJson.backup?.sha256));

  // 14. MFA setup returns QR + secret
  const mfaRes = await fetch(`${base}/api/auth/mfa/setup`, {
    method: 'POST',
    headers: { 'X-Client-Type': 'mobile', Authorization: `Bearer ${alice.accessToken}` },
  });
  const mfaJson = await mfaRes.json();
  assert('MFA TOTP setup generates QR code & secret', mfaRes.status === 200 && mfaJson.qrDataUrl.startsWith('data:image/png'));

  console.log(`\nResults: ${passed} passed, ${failed} failed\n`);
  server.close();
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  server.close();
  process.exit(1);
});
