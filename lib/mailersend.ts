import 'server-only';
import { brand } from './brand';

export function mailerSendSender() {
  const token = process.env.MAILERSEND_API_TOKEN?.trim();
  const from = process.env.MAILERSEND_FROM?.trim();
  if (!token || !from || !/^no-reply@[^\s@]+\.[^\s@]+$/i.test(from)) return null;

  return async (recipient: string, code: string) => {
    const response = await fetch('https://api.mailersend.com/v1/email', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: { name: brand.name, email: from },
        to: [{ email: recipient }],
        subject: `Your ${brand.name} code`,
        text: `Your code is ${code}. It expires in 10 minutes. If you didn’t request it, you can ignore this email.`,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });

    if (response.status !== 202 || !response.headers.has('x-message-id') ||
        response.headers.get('x-send-paused') === 'true') {
      throw new Error(`MailerSend did not queue the sign-in email (${response.status})`);
    }
  };
}
