import { api, ApiError, ok } from '@/lib/api';
import { recordAudit } from '@/lib/audit';
import { requireSession } from '@/lib/auth';
import { sendTestEmail } from '@/lib/email/test-send';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/** Sends one test email to the signed-in admin's own address. 5 per hour per admin, audited. The result carries the Resend message id or the error class. */
export const POST = api(async () => {
  const admin = await requireSession(['admin']);
  if (!admin.email) throw new ApiError(400, 'Your admin account has no email address to send the test to');
  await rateLimit(`email-test:${admin.uid}`, { limit: 5, windowMs: 60 * 60 * 1000 });
  const result = await sendTestEmail(admin.email, admin.uid);
  await recordAudit({ actorId: admin.uid, action: 'email.test', targetType: 'email', targetId: result.ok ? (result.mode === 'resend' ? (result.id ?? 'sent') : 'mock') : 'failed', meta: { mode: result.mode, ok: result.ok, domain: result.domain, ...(result.ok ? {} : { errorClass: result.errorClass }) } });
  return ok(result);
});
