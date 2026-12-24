import { BRAND } from '@/config/brand';
import { getDb } from '@/lib/db';
import { emailOutbox } from '@/lib/db/schema';
import { emailMode, resendDeliver } from '@/lib/email';
import { classifyEmailError, fromDomainOf, type EmailErrorClass } from '@/lib/email/status';

/**
 * "Send test email" on /admin/go-live: one real message to the signed-in admin's OWN address, and the outcome in a form that is safe to show:
 * the Resend message id on success, or the error class (`validation_error: domain not verified`). Never the key, never Resend's own text.
 */
export type TestEmailResult =
  | { ok: true; mode: 'resend'; id: string | null; domain: string | null }
  | { ok: true; mode: 'mock'; note: string; domain: string | null }
  | { ok: false; mode: 'resend'; errorClass: string; domain: string | null };

const REASON: Record<EmailErrorClass, string | null> = {
  domain_not_verified: 'domain not verified',
  api_key: 'API key rejected or missing',
  rate_limited: 'rate limited',
  network: 'network error',
  other: null,
};

export function describeResendError(name: string, status: number | null, message: string): string {
  const reason = REASON[classifyEmailError(message)] ?? (status ? `HTTP ${status}` : 'unknown error');
  return `${name}: ${reason}`;
}

export async function sendTestEmail(to: string, adminId: number): Promise<TestEmailResult> {
  const domain = fromDomainOf(process.env.EMAIL_FROM);
  if (emailMode() === 'mock') {
    return { ok: true, mode: 'mock', domain, note: 'Mock mode: nothing was sent. The message is only in /admin/outbox. Set EMAIL_ADAPTER=resend to deliver real email.' };
  }
  const subject = `${BRAND.name}: test email`;
  const text = `This is a test email from ${BRAND.name}.\n\nIf you can read it, residents will receive verification codes and order updates from this address.`;
  const out = await resendDeliver({ to, subject, text });
  const db = await getDb();
  await db.insert(emailOutbox).values({
    userId: adminId,
    toEmail: to.toLowerCase(),
    subject,
    bodyText: text,
    kind: 'test_email',
    status: out.ok ? 'sent' : 'failed',
    providerId: out.ok ? out.id : null,
    error: out.ok ? null : out.message.slice(0, 300),
  });
  if (out.ok) return { ok: true, mode: 'resend', id: out.id, domain };
  return { ok: false, mode: 'resend', errorClass: describeResendError(out.name, out.status, out.message), domain };
}
