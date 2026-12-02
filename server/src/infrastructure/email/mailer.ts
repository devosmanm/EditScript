import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

// The one place mail leaves the application. Messages carry one-time links, so their content is
// never logged, and errors never repeat the content, the address or the provider's key.

export type EmailMessage = { to: string; subject: string; text: string };
export type Mailer = { send: (message: EmailMessage) => Promise<void> };

export class EmailError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'EmailError';
  }
}

// Fixed by us, never taken from input: https://resend.com/docs/api-reference/emails/send-email
const RESEND_URL = 'https://api.resend.com/emails';
const SEND_TIMEOUT_MS = 10_000;

export function createResendMailer(options: {
  apiKey: string;
  from: string;
  /** Tests only. */
  fetchFn?: typeof fetch;
}): Mailer {
  const send = options.fetchFn ?? fetch;
  return {
    async send(message) {
      let response: Response;
      try {
        response = await send(RESEND_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${options.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: options.from,
            to: [message.to],
            subject: message.subject,
            text: message.text,
          }),
          redirect: 'error',
          signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
        });
      } catch {
        throw new EmailError('The email provider could not be reached.');
      }
      // Only the status: the provider's answer can quote the message back.
      if (!response.ok) throw new EmailError(`The email provider answered ${response.status}.`);
    },
  };
}

/** Development only: each message becomes a JSON file, so links can be followed without mail. */
export function createFileMailer(directory: string): Mailer {
  return {
    async send(message) {
      await mkdir(directory, { recursive: true });
      const name = `${Date.now()}-${randomUUID()}.json`;
      await writeFile(path.join(directory, name), JSON.stringify(message, null, 2), {
        mode: 0o600,
      });
    },
  };
}

/** Null when mail is turned off. The settings were validated at startup. */
export function createMailerFromEnv(env: {
  EMAIL_PROVIDER: 'none' | 'file' | 'resend';
  EMAIL_FROM?: string | undefined;
  RESEND_API_KEY?: string | undefined;
  EMAIL_OUTBOX_DIR: string;
}): Mailer | null {
  if (env.EMAIL_PROVIDER === 'file') return createFileMailer(env.EMAIL_OUTBOX_DIR);
  if (env.EMAIL_PROVIDER === 'resend') {
    return createResendMailer({
      apiKey: env.RESEND_API_KEY as string,
      from: env.EMAIL_FROM as string,
    });
  }
  return null;
}
