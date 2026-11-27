import { isIP } from 'node:net';
import { isPublicAddress } from './ip-policy.js';
import { TransportFailure } from './transport-errors.js';

/** The rules for where the server may connect. Tests can supply a looser one; production never does. */
export type DestinationPolicy = {
  isAddressAllowed: (address: string) => boolean;
  blockedPorts: ReadonlySet<number>;
};

// Ports used by services that should never be reached through an HTTP tool (mail, remote login,
// databases, file sharing, and similar). PROPOSED default: see docs/threat-model-execution.md.
const BLOCKED_PORTS = new Set([
  22, 23, 25, 110, 111, 119, 135, 137, 138, 139, 143, 445, 465, 587, 993, 995, 1433, 3306, 3389,
  5432, 5900, 6379,
]);

export const STRICT_POLICY: DestinationPolicy = {
  isAddressAllowed: isPublicAddress,
  blockedPorts: BLOCKED_PORTS,
};

// Names that mean "this machine or an internal network". Defence in depth: the IP check after
// DNS resolution is what actually decides, but there is no reason to even look these up.
const BLOCKED_HOSTNAMES = new Set(['localhost', 'metadata.google.internal']);
const BLOCKED_HOSTNAME_SUFFIXES = [
  '.localhost',
  '.local',
  '.localdomain',
  '.internal',
  '.lan',
  '.home.arpa',
  '.corp',
  '.intranet',
];

export function stripBrackets(hostname: string): string {
  return hostname.startsWith('[') && hostname.endsWith(']') ? hostname.slice(1, -1) : hostname;
}

/**
 * Validates one URL (the original request, or a redirect target) before any connection.
 * Returns the parsed URL, or throws TransportFailure. Parsing uses the WHATWG URL parser, which
 * turns tricks like http://2130706433/ or http://0x7f.1/ into plain dotted addresses first.
 */
export function checkDestination(raw: string, policy: DestinationPolicy): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new TransportFailure('INVALID_URL');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new TransportFailure('UNSUPPORTED_SCHEME');
  }
  // Credentials inside a URL are never forwarded: they would end up in logs and Referer headers.
  if (url.username !== '' || url.password !== '') throw new TransportFailure('INVALID_URL');

  const hostname = stripBrackets(url.hostname).toLowerCase().replace(/\.$/, '');
  if (hostname === '') throw new TransportFailure('INVALID_URL');

  const port = url.port === '' ? (url.protocol === 'https:' ? 443 : 80) : Number(url.port);
  if (port < 1 || port > 65535 || policy.blockedPorts.has(port)) {
    throw new TransportFailure('BLOCKED_DESTINATION');
  }

  if (isIP(hostname) !== 0) {
    // An IP literal never goes through DNS, so it must be judged here.
    if (!policy.isAddressAllowed(hostname)) throw new TransportFailure('BLOCKED_DESTINATION');
    return url;
  }

  // A name with no dot ("intranet", "metadata") is resolved through the host's search domains.
  if (!hostname.includes('.')) throw new TransportFailure('BLOCKED_DESTINATION');
  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
  ) {
    throw new TransportFailure('BLOCKED_DESTINATION');
  }
  return url;
}

/** A URL safe to show or log: scheme, host and path only. No credentials, query string or fragment. */
export function sanitizeUrl(url: URL): string {
  return `${url.origin}${url.pathname}`;
}
