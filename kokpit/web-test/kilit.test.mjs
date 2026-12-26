// Şifre kilidi testleri. Çalıştır: node --test kokpit/web-test/kilit.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import kilit, { config } from '../../netlify/edge-functions/kokpit-kilit.js';

const ctx = { next: async () => new Response('UYGULAMA', { headers: { 'Content-Type': 'text/html' } }) };
const get = (path, cookie) => kilit(new Request('https://site.test' + path, { headers: cookie ? { cookie } : {} }), ctx);
const login = (pw) => kilit(new Request('https://site.test/kokpit/app/giris', { method: 'POST', body: new URLSearchParams({ sifre: pw }) }), ctx);

test('şifre ayarlı değilse kimse giremez', async () => {
  delete process.env.KOKPIT_SIFRE;
  const r = await get('/kokpit/app/');
  assert.equal(r.status, 503);
  assert.ok(!(await r.text()).includes('UYGULAMA'));
});

test('girişsiz istek uygulamayı görmez, doğru şifre çerez verir', async () => {
  process.env.KOKPIT_SIFRE = 'gizli-sifre-123';
  for (const p of ['/kokpit/app/', '/kokpit/app/app.js', '/kokpit/app/core.js']) {
    const r = await get(p);
    assert.equal(r.status, 401);
    assert.ok(!(await r.text()).includes('UYGULAMA'));
    assert.equal(r.headers.get('x-robots-tag'), 'noindex, nofollow');
  }
  const bad = await login('yanlis');
  assert.equal(bad.status, 401);
  assert.equal(bad.headers.get('set-cookie'), null);

  const ok = await login('gizli-sifre-123');
  assert.equal(ok.status, 303);
  const sc = ok.headers.get('set-cookie');
  assert.match(sc, /HttpOnly/); assert.match(sc, /Secure/); assert.match(sc, /Path=\/kokpit\/app/);
  const cookie = sc.split(';')[0];
  const r = await get('/kokpit/app/', cookie);
  assert.equal(r.status, 200);
  assert.equal(await r.text(), 'UYGULAMA');
  assert.equal(r.headers.get('cache-control'), 'private, no-store');

  // Sahte çerez ve şifre değişince eski çerez geçersiz
  assert.equal((await get('/kokpit/app/', 'kk_oturum=abc')).status, 401);
  process.env.KOKPIT_SIFRE = 'yeni-sifre-456';
  assert.equal((await get('/kokpit/app/', cookie)).status, 401);
});

test('çıkış çerezi siler; yol ayarı yalnızca /kokpit/app', async () => {
  const r = await get('/kokpit/app/cikis');
  assert.equal(r.status, 303);
  assert.match(r.headers.get('set-cookie'), /Max-Age=0/);
  assert.deepEqual(config.path, ['/kokpit/app', '/kokpit/app/*']);
});
