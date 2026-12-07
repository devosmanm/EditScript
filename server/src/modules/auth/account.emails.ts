import { renderEmail } from '../../infrastructure/email/layout.js';
import type { EmailMessage } from '../../infrastructure/email/mailer.js';

// The words of the account emails. The look is shared (infrastructure/email/layout.ts).

export function confirmationEmail(to: string, link: string, hours: number): EmailMessage {
  return {
    to,
    subject: 'Confirm your email address for DevAPI Studio',
    ...renderEmail({
      heading: 'Confirm your email address',
      preview: 'One click finishes setting up your account.',
      paragraphs: [
        'Welcome to DevAPI Studio.',
        'Please confirm your email address to finish setting up your account.',
      ],
      action: { label: 'Confirm email address', url: link },
      notes: [
        `The link works once, for ${hours} hours.`,
        'If you did not create an account, you can ignore this message.',
      ],
    }),
  };
}

export function passwordResetEmail(to: string, link: string, minutes: number): EmailMessage {
  return {
    to,
    subject: 'Reset your DevAPI Studio password',
    ...renderEmail({
      heading: 'Reset your password',
      preview: `Choose a new password. The link lasts ${minutes} minutes.`,
      paragraphs: [
        'We received a request to reset the password of your DevAPI Studio account.',
        'Use the button below to choose a new one.',
      ],
      action: { label: 'Choose a new password', url: link },
      notes: [
        `The link works once, for ${minutes} minutes.`,
        'If you did not ask for this, ignore this message: your password is unchanged.',
      ],
    }),
  };
}

export function passwordChangedEmail(to: string, resetPage: string): EmailMessage {
  return {
    to,
    subject: 'Your DevAPI Studio password was changed',
    ...renderEmail({
      heading: 'Your password was changed',
      preview: 'Every device was signed out.',
      paragraphs: ['Your password was just changed and every device was signed out.'],
      action: { label: 'Not you? Reset your password', url: resetPage },
      notes: ['If you made this change, there is nothing else to do.'],
    }),
  };
}
