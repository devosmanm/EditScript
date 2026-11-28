export type TokenKind = 'key' | 'string' | 'number' | 'literal' | 'plain';

export type Token = { text: string; kind: TokenKind };

// A JSON string (optionally followed by ":" which makes it a key), a number, or true/false/null.
const PATTERN =
  /("(?:\\.|[^"\\\n])*")(\s*:)?|(?<![\w.])(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b|\b(true|false|null)\b/g;

/**
 * Splits one line of JSON into pieces to colour. The pieces always join back into exactly the
 * original line, so colouring can never change or hide any of the text. Text that is not valid
 * JSON is simply left as "plain" where it does not match.
 */
export function tokenizeJsonLine(line: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(PATTERN)) {
    const start = match.index ?? 0;
    if (start > last) tokens.push({ text: line.slice(last, start), kind: 'plain' });
    if (match[1] !== undefined) {
      tokens.push({ text: match[1], kind: match[2] !== undefined ? 'key' : 'string' });
      if (match[2] !== undefined) tokens.push({ text: match[2], kind: 'plain' });
    } else if (match[3] !== undefined) {
      tokens.push({ text: match[3], kind: 'number' });
    } else {
      tokens.push({ text: match[4] ?? '', kind: 'literal' });
    }
    last = start + match[0].length;
  }
  if (last < line.length) tokens.push({ text: line.slice(last), kind: 'plain' });
  return tokens;
}
