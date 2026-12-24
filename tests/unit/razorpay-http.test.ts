import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';

/**
 * M1: the real Razorpay SDK and its HTTP client (axios) talk to a stub HTTP server, so a dependency bump cannot silently change what goes
 * on the wire: method, path, Basic auth header, JSON body. The SDK is wrapped only to point its base URL at the stub.
 */
type Seen = { method: string; url: string; headers: http.IncomingHttpHeaders; body: unknown };
const seen: Seen[] = [];
let server: http.Server;
let base = '';

vi.mock('razorpay', async (orig) => {
  const Real = (await orig<{ default: new (o: Record<string, unknown>) => { api: { rq: { defaults: { baseURL: string } } } } }>()).default;
  return {
    default: class extends Real {
      constructor(o: Record<string, unknown>) {
        super(o);
        this.api.rq.defaults.baseURL = process.env.RZP_STUB_URL as string;
      }
    },
  };
});

beforeAll(async () => {
  server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      seen.push({ method: req.method ?? '', url: req.url ?? '', headers: req.headers, body: raw ? JSON.parse(raw) : null });
      res.setHeader('content-type', 'application/json');
      if (req.url?.startsWith('/v1/orders') && req.method === 'POST') return void res.end(JSON.stringify({ id: 'order_STUB1', status: 'created', amount: (JSON.parse(raw) as { amount: number }).amount }));
      if (req.url?.includes('/refund')) return void res.end(JSON.stringify({ id: 'rfnd_STUB1', status: 'processed' }));
      if (req.url?.includes('missing')) {
        res.statusCode = 400;
        return void res.end(JSON.stringify({ error: { code: 'BAD_REQUEST_ERROR', description: 'The id provided does not exist' } }));
      }
      if (req.url?.startsWith('/v1/payments/')) return void res.end(JSON.stringify({ id: 'pay_STUB1', order_id: 'order_STUB1', status: 'captured', amount: 2000 }));
      res.statusCode = 404;
      res.end(JSON.stringify({ error: { description: 'not found' } }));
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  process.env.RZP_STUB_URL = base;
  process.env.RAZORPAY_KEY_ID = 'rzp_test_STUBKEY';
  process.env.RAZORPAY_KEY_SECRET = 'stub_secret_value';
  delete process.env.PAYMENTS_ADAPTER;
  process.env.SITE_URL = 'https://kootu.example.in';
});
afterAll(async () => {
  await new Promise<void>((r) => server.close(() => r()));
});

describe('M1: Razorpay requests are unchanged (real SDK + axios against a stub server, razorpay_test mode)', () => {
  test('order creation: POST /v1/orders with Basic auth, JSON content type and the tagged body', async () => {
    const { createRazorpayOrder, receiptFor } = await import('@/lib/payments/razorpay');
    const r = await createRazorpayOrder({ amountInPaise: 2000, receipt: receiptFor('o', 42), kind: 'order_fee', ref: 42, notes: { orderId: '42' } });
    expect(r).toEqual({ id: 'order_STUB1', keyId: 'rzp_test_STUBKEY' });
    const req = seen.find((s) => s.url.startsWith('/v1/orders'))!;
    expect(req.method).toBe('POST');
    expect(req.url).toBe('/v1/orders');
    expect(req.headers.authorization).toBe(`Basic ${Buffer.from('rzp_test_STUBKEY:stub_secret_value').toString('base64')}`);
    expect(String(req.headers['content-type'])).toContain('application/json');
    expect(String(req.headers['user-agent'])).toMatch(/^razorpay-node@/);
    expect(req.body).toEqual({
      amount: 2000,
      currency: 'INR',
      receipt: 'kt-o42',
      notes: { orderId: '42', app: 'kootu', env: 'kootu.example.in', kind: 'order_fee', ref: '42' },
      payment_capture: 1,
    });
  });

  test('fetching a payment is GET /v1/payments/:id with the same auth', async () => {
    const { fetchRazorpayPayment } = await import('@/lib/payments/razorpay');
    const p = await fetchRazorpayPayment('pay_STUB1');
    expect(p).toMatchObject({ id: 'pay_STUB1', status: 'captured', amount: 2000 });
    const req = seen.find((s) => s.url === '/v1/payments/pay_STUB1')!;
    expect(req.method).toBe('GET');
    expect(req.headers.authorization).toMatch(/^Basic /);
  });

  test('a refund is POST /v1/payments/:id/refund with amount, speed and our tag in the notes', async () => {
    const { createRazorpayRefund } = await import('@/lib/payments/razorpay');
    const r = await createRazorpayRefund({ paymentId: 'pay_STUB1', amountInPaise: 500, notes: { orderId: '42' } });
    expect(r).toEqual({ id: 'rfnd_STUB1', status: 'processed' });
    const req = seen.find((s) => s.url === '/v1/payments/pay_STUB1/refund')!;
    expect(req.method).toBe('POST');
    expect(req.body).toEqual({ amount: 500, notes: { orderId: '42', app: 'kootu' }, speed: 'normal' });
  });

  test('a Razorpay error status reaches the caller (the SDK rejects, nothing is swallowed)', async () => {
    const { fetchRazorpayPayment } = await import('@/lib/payments/razorpay');
    await expect(fetchRazorpayPayment('pay_missing')).rejects.toMatchObject({ statusCode: 400, error: { description: 'The id provided does not exist' } });
  });
});
