import { useState, type FormEvent } from 'react';
import { ApiError } from '../../../lib/api-client';

type Props = {
  label: string;
  initialValue?: string;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  onSubmit: (name: string) => void;
  onCancel: () => void;
};

/** A small named-input form used for creating and renaming collections and folders. */
export function InlineNameForm({
  label,
  initialValue = '',
  submitLabel,
  pending,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const [name, setName] = useState(initialValue);
  const message =
    error instanceof ApiError
      ? (error.details?.[0]?.message ?? error.message)
      : error
        ? 'Could not reach the server. Try again.'
        : null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (name.trim() !== '') onSubmit(name.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="mt-1 space-y-1" noValidate>
      <label className="block text-xs font-medium">
        {label}
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
          className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-sm font-normal"
        />
      </label>
      {message && (
        <p role="alert" className="text-xs text-red-700">
          {message}
        </p>
      )}
      <div className="flex gap-2 text-xs">
        <button
          type="submit"
          disabled={pending || name.trim() === ''}
          className="rounded bg-slate-900 px-2 py-1 text-white disabled:opacity-50"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-slate-300 px-2 py-1"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
