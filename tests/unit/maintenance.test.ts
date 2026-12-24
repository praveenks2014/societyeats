import { eq } from 'drizzle-orm';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { call, jsonReq, loginAs } from '../helpers/http';
import { makeSociety, makeUser } from '../helpers/fixtures';
import { useTestDb } from '../helpers/db';
import * as s from '@/lib/db/schema';
import { buildGoLiveRows } from '@/lib/go-live';
import { SETTING_DEFS } from '@/lib/settings/defs';
import { fromDomainOf, fromDomainProblem } from '@/lib/email/status';

vi.mock('next/headers', () => import('../helpers/next-headers'));

let db: Awaited<ReturnType<typeof useTestDb>>;
let societyId: number;
const saved = { ...process.env };
beforeAll(async () => {
  process.env.MOCK_MODE = 'true';
  db = await useTestDb();
  societyId = (await makeSociety(db)).id;
});
afterEach(() => {
  vi.restoreAllMocks();
  for (const k of ['EMAIL_ADAPTER', 'EMAIL_FROM', 'RESEND_API_KEY', 'ADMIN_EMAILS']) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

const settings = Object.fromEntries(Object.entries(SETTING_DEFS).map(([k, d]) => [k, (d as { def: unknown }).def])) as never;
const base = { storageReachable: true, cronFresh: true, legalAllReviewed: true, legalCount: 1 };
const row = (key: string, f: Record<string, unknown>) => buildGoLiveRows(settings, {}, { ...base, ...f }).find((r) => r.key === key)!;

describe('M3: cron state in /api/health', () => {
  test('never, stale and ok: each is reported, and the probe stays HTTP 200 for all three', async () => {
    const { GET } = await import('@/app/api/health/route');
    const { setPlatformSetting } = await import('@/lib/db/platform');
    await db.delete(s.platformConfig).where(eq(s.platformConfig.key, 'cronLastRunAt'));
    const never = await GET();
    expect(never.status).toBe(200);
    expect(await never.json()).toMatchObject({ status: 'ok', checks: { db: 'ok', storage: 'ok', cron: 'never' }, cronAgeMinutes: null });

    await setPlatformSetting('cronLastRunAt', new Date(Date.now() - 3 * 3_600_000).toISOString());
    const stale = await GET();
    expect(stale.status).toBe(200);
    expect(await stale.json()).toMatchObject({ status: 'ok', checks: { cron: 'stale' } });

    await setPlatformSetting('cronLastRunAt', new Date().toISOString());
    const fresh = await GET();
    expect(fresh.status).toBe(200);
    expect(await fresh.json()).toMatchObject({ status: 'ok', checks: { cron: 'ok' } });
  });

  test('the stale threshold is the cronStaleMinutes setting', async () => {
    const { GET } = await import('@/app/api/health/route');
    const { setPlatformSetting } = await import('@/lib/db/platform');
    await setPlatformSetting('cronStaleMinutes', '120');
    await setPlatformSetting('cronLastRunAt', new Date(Date.now() - 90 * 60_000).toISOString());
    expect((await (await GET()).json()).checks.cron).toBe('ok');
    await setPlatformSetting('cronStaleMinutes', '15');
    expect((await (await GET()).json()).checks.cron).toBe('stale');
  });

  test('a real outage (storage down) is still a 503', async () => {
    const { GET } = await import('@/app/api/health/route');
    const storage = await import('@/lib/storage');
    vi.spyOn(await storage.getStorage(), 'ping').mockRejectedValue(new Error('down'));
    const r = await GET();
    expect(r.status).toBe(503);
    expect(await r.json()).toMatchObject({ status: 'degraded', checks: { storage: 'fail' } });
  });

  test('the go-live cron row says what to do when no run was ever recorded', () => {
    expect(row('cron', { cronFresh: false, cronNever: true })).toMatchObject({ status: 'missing', kind: 'ops', blocking: false, detail: expect.stringContaining("Scheduled jobs have never run: set up cron-job.org (README, 'Scheduled jobs on Autoscale')") });
    expect(row('cron', { cronFresh: false, cronNever: false }).detail).toBeUndefined(); // stale, but it did run once
    expect(row('cron', { cronFresh: true, cronNever: false }).status).toBe('ok');
  });
});

describe('M3: Email delivery row and the sending domain', () => {
  test('the sending domain is shown, and a free or shared domain is amber', () => {
    expect(fromDomainOf('Kootu <no-reply@mail.kootu.in>')).toBe('mail.kootu.in');
    expect(fromDomainOf('no-reply@Gmail.com')).toBe('gmail.com');
    expect(fromDomainOf(undefined)).toBeNull();
    for (const f of ['Kootu <kootu@gmail.com>', 'a@yahoo.co.in', 'a@outlook.com', 'a@hotmail.com', 'a@icloud.com', 'a@proton.me', 'a@rediffmail.com']) expect(fromDomainProblem(f), f).toBe('shared_domain');
    expect(fromDomainProblem('Kootu <no-reply@mail.kootu.in>')).toBeNull();
    expect(fromDomainProblem('onboarding@resend.dev')).toBe('test_domain');

    const good = row('emailDelivery', { email: { mode: 'resend', lastSend: { ok: true, errorClass: null }, fromProblem: null, fromDomain: 'mail.kootu.in' } });
    expect(good).toMatchObject({ status: 'ok', detail: expect.stringContaining('Sending domain: mail.kootu.in.') });
    const shared = row('emailDelivery', { email: { mode: 'resend', lastSend: null, fromProblem: 'shared_domain', fromDomain: 'gmail.com' } });
    expect(shared).toMatchObject({ status: 'warn', detail: expect.stringMatching(/Sending domain: gmail\.com\..*free or shared/) });
    const test = row('emailDelivery', { email: { mode: 'resend', lastSend: null, fromProblem: 'test_domain', fromDomain: 'resend.dev' } });
    expect(test).toMatchObject({ status: 'warn', detail: expect.stringContaining('Sending domain: resend.dev.') });
  });
});

describe('M3: "Send test email"', () => {
  const resend = (status: number, body: unknown) => vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

  async function adminSession() {
    const admin = await makeUser(db, 'admin', { societyId });
    process.env.ADMIN_EMAILS = admin.email!;
    process.env.EMAIL_ADAPTER = 'resend';
    process.env.RESEND_API_KEY = 're_SECRET_KEY_VALUE_123';
    process.env.EMAIL_FROM = 'Kootu <no-reply@mail.kootu.in>';
    await loginAs(admin.id);
    return admin;
  }
  const post = async () => {
    const { POST } = await import('@/app/api/admin/email-test/route');
    return call(POST as never, jsonReq('/api/admin/email-test', {}));
  };

  test('success: one email to the admin’s own address, the Resend message id back, the key never shown', async () => {
    const admin = await adminSession();
    const spy = resend(200, { id: 'msg_RESEND_123' });
    const r = await post();
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ ok: true, mode: 'resend', id: 'msg_RESEND_123', domain: 'mail.kootu.in' });
    expect(JSON.stringify(r.json)).not.toContain('SECRET_KEY');
    const [url, init] = spy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    const sent = JSON.parse(String(init.body)) as { to: string[]; from: string };
    expect(sent.to).toEqual([admin.email]);
    expect(sent.from).toBe('Kootu <no-reply@mail.kootu.in>');
    const audit = (await db.select().from(s.auditLog).where(eq(s.auditLog.action, 'email.test')))[0];
    expect(audit).toMatchObject({ actorId: admin.id, targetId: 'msg_RESEND_123' });
    expect((await db.select().from(s.emailOutbox).where(eq(s.emailOutbox.kind, 'test_email')))[0]).toMatchObject({ status: 'sent', providerId: 'msg_RESEND_123' });
  });

  test.each([
    ['403 domain not verified', 403, { statusCode: 403, name: 'validation_error', message: 'The mail.kootu.in domain is not verified. Please, add and verify your domain on https://resend.com/domains' }, 'validation_error: domain not verified'],
    ['422 invalid from', 422, { statusCode: 422, name: 'validation_error', message: 'Invalid `from` field: the from address is not verified' }, 'validation_error: domain not verified'],
    ['403 restricted key', 403, { statusCode: 403, name: 'restricted_api_key', message: 'This API key is restricted to only send emails' }, 'restricted_api_key: API key rejected or missing'],
    ['401 invalid key', 401, { statusCode: 401, name: 'invalid_api_key', message: 'API key is invalid' }, 'invalid_api_key: API key rejected or missing'],
    ['429 rate limit', 429, { statusCode: 429, name: 'rate_limit_exceeded', message: 'Too many requests, rate limit hit' }, 'rate_limit_exceeded: rate limited'],
  ])('a stubbed Resend %s returns the error class only', async (_n, status, body, want) => {
    await adminSession();
    resend(status, body);
    const r = await post();
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ ok: false, mode: 'resend', errorClass: want });
    const text = JSON.stringify(r.json);
    expect(text).not.toContain('SECRET_KEY');
    expect(text).not.toContain('resend.com/domains'); // Resend's own message text is not echoed
    expect((await db.select().from(s.emailOutbox).where(eq(s.emailOutbox.kind, 'test_email'))).some((m) => m.status === 'failed')).toBe(true);
  });

  test('a network failure and a missing key are classed too', async () => {
    await adminSession();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('fetch failed'));
    expect((await post()).json).toMatchObject({ ok: false, errorClass: 'network_error: network error' });
    delete process.env.RESEND_API_KEY;
    expect((await post()).json).toMatchObject({ ok: false, errorClass: 'missing_api_key: API key rejected or missing' });
  });

  test('mock mode says nothing was sent', async () => {
    await adminSession();
    process.env.EMAIL_ADAPTER = 'mock';
    const spy = vi.spyOn(globalThis, 'fetch');
    const r = await post();
    expect(r.json).toMatchObject({ ok: true, mode: 'mock', note: expect.stringContaining('nothing was sent') });
    expect(spy).not.toHaveBeenCalled();
  });

  test('5 per hour per admin: the sixth is refused with 429; another admin is unaffected; non-admins are refused', async () => {
    const a = await adminSession();
    resend(200, { id: 'msg_1' });
    for (let i = 0; i < 5; i++) expect((await post()).status, `send ${i + 1}`).toBe(200);
    const sixth = await post();
    expect(sixth.status).toBe(429);
    expect(JSON.stringify(sixth.json)).not.toContain('SECRET_KEY');
    const b = await makeUser(db, 'admin', { societyId });
    process.env.ADMIN_EMAILS = `${a.email},${b.email}`;
    await loginAs(b.id);
    expect((await post()).status).toBe(200);
    const buyer = await makeUser(db, 'buyer', { societyId });
    await loginAs(buyer.id);
    expect((await post()).status).toBe(403);
  });
});
