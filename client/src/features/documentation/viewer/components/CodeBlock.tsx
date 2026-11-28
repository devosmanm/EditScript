import type { ExampleView } from '../model/view-types';

/** An example or sample value, shown as text in a box. Focusable so it can be scrolled by keyboard. */
export function CodeBlock({ example }: { example: ExampleView }) {
  return (
    <figure className="space-y-1">
      <figcaption className="flex flex-wrap items-center gap-2 text-xs text-fg-secondary">
        <span className="font-medium">{example.label}</span>
        {example.kind === 'generated' && (
          <span className="rounded bg-surface-muted px-1.5">generated, not from the document</span>
        )}
      </figcaption>
      {example.note ? (
        <p className="field-hint text-xs">{example.note}</p>
      ) : (
        <pre
          tabIndex={0}
          aria-label={`Example: ${example.label}`}
          className="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-md border border-line bg-surface-subtle p-3 font-mono text-xs"
        >
          {example.text}
        </pre>
      )}
      {example.clipped && <p className="field-hint text-xs">The example was shortened.</p>}
    </figure>
  );
}
