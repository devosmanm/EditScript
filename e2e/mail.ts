import { readdir, readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { OUTBOX_URL } from './constants';

// The test API writes its mail into a folder. These read it, as a person reads their inbox.

export type Mail = { to: string; subject: string; text: string };

async function mailsTo(email: string, subject: RegExp): Promise<Mail[]> {
  const names = await readdir(OUTBOX_URL).catch(() => [] as string[]);
  const mails: Mail[] = [];
  for (const name of names.sort()) {
    const text = await readFile(new URL(name, OUTBOX_URL), 'utf8').catch(() => '');
    if (!text.includes(email)) continue;
    const mail = JSON.parse(text) as Mail;
    if (mail.to === email && subject.test(mail.subject)) mails.push(mail);
  }
  return mails;
}

/** The newest message of this kind, once there are at least `count` of them. */
export async function newestMail(email: string, subject: RegExp, count = 1): Promise<Mail> {
  await expect
    .poll(async () => (await mailsTo(email, subject)).length, { timeout: 20_000 })
    .toBeGreaterThanOrEqual(count);
  return (await mailsTo(email, subject)).at(-1) as Mail;
}

export const linkIn = (mail: Mail) => /https?:\/\/\S+#token=\S+/.exec(mail.text)?.[0] ?? '';
export const codeIn = (mail: Mail) => /\b\d{6}\b/.exec(mail.text)?.[0] ?? '';

/** The token of the confirmation link sent to this address. */
export async function confirmationToken(email: string): Promise<string> {
  const link = linkIn(await newestMail(email, /Confirm your email/));
  return link.split('#token=')[1] ?? '';
}
