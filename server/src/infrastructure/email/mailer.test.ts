import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createFileMailer, createMailerFromEnv, createResendMailer, EmailError } from './mailer.js';

const MESSAGE = {
  to: 'someone@example.test',
  subject: 'Reset',
  text: 'https://app.test/reset-password#token=SECRET-TOKEN',
};

describe('the Resend mailer', () => {
  it('posts the message to Resend with the key in the Authorization header', async () => {
    const fetchFn = vi.fn<typeof fetch>(() => Promise.resolve(new Response('{}', { status: 200 })));
    await createResendMailer({ apiKey: 're_key', from: 'App <a@x.test>', fetchFn }).send(MESSAGE);

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.method).toBe('POST');
    expect(init.redirect).toBe('error');
    expect((init.headers as Record<string, string>)['Authorization']).toBe('Bearer re_key');
    expect(JSON.parse(init.body as string)).toEqual({
      from: 'App <a@x.test>',
      to: ['someone@example.test'],
      subject: 'Reset',
      text: MESSAGE.text,
    });
  });

  it.each([
    ['a refusal', () => Promise.resolve(new Response(MESSAGE.text, { status: 422 })), /422/],
    ['a network failure', () => Promise.reject(new Error(MESSAGE.text)), /could not be reached/],
  ])('reports %s without repeating the message, address or key', async (_label, answer, say) => {
    const mailer = createResendMailer({ apiKey: 're_key', from: 'a@x.test', fetchFn: answer });
    const error = await mailer.send(MESSAGE).then(
      () => null,
      (err: unknown) => err as Error,
    );
    expect(error).toBeInstanceOf(EmailError);
    expect(error?.message).toMatch(say);
    const everything = `${error?.message} ${String(error?.cause ?? '')}`;
    expect(everything).not.toMatch(/SECRET-TOKEN|someone@|re_key/);
  });
});

describe('the development file mailer', () => {
  it('writes one file per message', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'devapi-mail-'));
    try {
      const mailer = createFileMailer(path.join(directory, 'outbox'));
      await mailer.send(MESSAGE);
      await mailer.send({ ...MESSAGE, subject: 'Second' });
      const names = await readdir(path.join(directory, 'outbox'));
      expect(names).toHaveLength(2);
      const first = await readFile(
        path.join(directory, 'outbox', names.sort()[0] as string),
        'utf8',
      );
      expect(JSON.parse(first)).toMatchObject({ to: 'someone@example.test' });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});

describe('choosing a mailer', () => {
  it('follows the setting, and "none" means no mailer', () => {
    const base = { EMAIL_OUTBOX_DIR: '.outbox' };
    expect(createMailerFromEnv({ ...base, EMAIL_PROVIDER: 'none' })).toBeNull();
    expect(createMailerFromEnv({ ...base, EMAIL_PROVIDER: 'file' })).not.toBeNull();
    expect(
      createMailerFromEnv({
        ...base,
        EMAIL_PROVIDER: 'resend',
        RESEND_API_KEY: 'k',
        EMAIL_FROM: 'a@x.test',
      }),
    ).not.toBeNull();
  });
});
