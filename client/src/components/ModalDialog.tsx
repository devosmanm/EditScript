import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select, textarea';

/**
 * A blocking confirmation (role "alertdialog"). It moves focus inside when it opens, keeps Tab
 * inside while open, treats Escape as "dismiss", and puts focus back where it was on close.
 * Mark the safest button with `data-autofocus`.
 */
export function ModalDialog({
  label,
  onDismiss,
  role = 'alertdialog',
  wide = false,
  top = false,
  children,
}: {
  label: string;
  onDismiss: () => void;
  /** "alertdialog" asks for a decision; "dialog" is for tools such as search. */
  role?: 'alertdialog' | 'dialog';
  wide?: boolean;
  /** Align near the top of the screen instead of the middle. */
  top?: boolean;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  // Kept in a ref so a new onDismiss function on each render does not re-run the focus effect.
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const target =
      panel.current?.querySelector<HTMLElement>('[data-autofocus]') ??
      panel.current?.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
    return () => before?.focus?.();
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      dismiss.current();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [...(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center bg-neutral-950/40 p-4 ${top ? 'items-start pt-[12vh]' : 'items-center'}`}
    >
      <div
        ref={panel}
        role={role}
        aria-modal="true"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={`card w-full p-5 shadow-md ${wide ? 'max-w-xl' : 'max-w-md'}`}
      >
        {children}
      </div>
    </div>
  );
}
