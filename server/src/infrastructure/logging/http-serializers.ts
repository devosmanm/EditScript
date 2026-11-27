// What the access log records about a request and response. An allow-list: anything not named
// here (headers, cookies, query strings, bodies, IP addresses) is never written.

export function serializeRequest(req: { id: unknown; method: string; url: string }) {
  return {
    id: req.id,
    method: req.method,
    // The path only. The query string can carry API keys.
    path: req.url.split('?')[0],
  };
}

export function serializeResponse(res: { statusCode: number }) {
  return { statusCode: res.statusCode };
}
