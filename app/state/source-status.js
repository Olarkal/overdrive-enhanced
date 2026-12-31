// Public, token-free messages for a server's actual refusal. Never try to bypass a refusal.
function sourceStatusError(response) {
  const status = Number(response?.status);
  const message = {
    401: 'Authentication required (HTTP 401). Sign in to the source if you have access.',
    403: 'Access denied (HTTP 403). The source rejected this request.',
    404: 'Source unavailable: HTTP 404. Choose another source.',
    410: 'Source unavailable: HTTP 410. Choose another source.',
    429: 'Source rate limited (HTTP 429). Wait before retrying.',
    503: 'Source unavailable or overloaded (HTTP 503). Try again later.'
  }[status] || (status >= 400 && status <= 599 ? `Source returned HTTP ${status}. Try again later.` :
    'Captured file failed validation or expired. Reopen the page and retry.');
  const error = new Error(message);
  error.status = status;
  error.retryable = [408, 425, 500, 502, 503, 504].includes(status);
  const raw = String(response?.headers?.['retry-after'] || '').trim();
  if (raw) {
    const until = /^\d+$/.test(raw) ? Number(raw) * 1000 : Date.parse(raw) - Date.now();
    if (Number.isFinite(until) && until > 0) error.retryAfterMs = until;
    else if (until === Infinity) error.retryAfterMs = Infinity;
  }
  return error;
}
export { sourceStatusError };
