import { tokenizeJsonLine, type TokenKind } from '../json-tokens';

// Colouring a very large body would create a huge number of elements, so it stays plain.
const HIGHLIGHT_LIMIT = 100_000;

const COLOR: Record<TokenKind, string> = {
  key: 'text-brand-800',
  string: 'text-success',
  number: 'text-info',
  literal: 'text-warning',
  plain: '',
};

type Props = {
  text: string;
  /** "json" colours keys, strings, numbers and true/false/null. */
  language: 'json' | 'text';
};

/**
 * Response text with line numbers. Only React text nodes are used (never HTML), so a body that
 * contains markup or script is shown as characters. The element labelled "Response body" holds
 * exactly the original text; the line numbers are a separate, hidden column.
 */
export function CodeView({ text, language }: Props) {
  const lines = text.split('\n');
  const highlight = language === 'json' && text.length <= HIGHLIGHT_LIMIT;

  return (
    <div
      role="region"
      aria-label="Scrollable response body"
      tabIndex={0}
      className="h-72 max-h-[80vh] min-h-24 resize-y overflow-auto rounded-md border border-line bg-surface-subtle font-mono text-xs leading-5"
    >
      <div className="flex min-w-max p-3">
        <div aria-hidden className="select-none whitespace-pre pr-4 text-right text-fg-muted">
          {lines.map((_, index) => index + 1).join('\n')}
        </div>
        <pre aria-label="Response body" className="m-0 whitespace-pre">
          {lines.map((line, index) => (
            <span key={index}>
              {highlight
                ? tokenizeJsonLine(line).map((token, tokenIndex) => (
                    <span key={tokenIndex} className={COLOR[token.kind]}>
                      {token.text}
                    </span>
                  ))
                : line}
              {index < lines.length - 1 ? '\n' : ''}
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
}
