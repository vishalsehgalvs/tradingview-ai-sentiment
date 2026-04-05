/**
 * Validates that an incoming TradingView webhook payload has the expected shape
 * and carries the correct shared secret before any processing takes place.
 *
 * The TradingView alert message JSON must include a "secret" field whose value
 * matches the WEBHOOK_SECRET environment variable.
 *
 * Expected minimum payload shape:
 * {
 *   secret: string,
 *   ticker: string,
 *   exchange: string,
 *   interval: string,
 *   open: number,
 *   high: number,
 *   low: number,
 *   close: number,
 *   volume: number,
 *   time: string (ISO-8601)
 * }
 */
export function validateWebhookPayload(body) {
  const errors = [];

  // Secret check — constant-time comparison avoids timing attacks
  const expected = process.env.WEBHOOK_SECRET;
  if (!expected) {
    throw new Error('WEBHOOK_SECRET environment variable is not configured');
  }

  const provided = String(body?.secret ?? '');
  if (!timingSafeEqual(provided, expected)) {
    errors.push('Invalid or missing webhook secret');
  }

  const requiredStrings = ['ticker', 'exchange', 'interval'];
  for (const field of requiredStrings) {
    if (typeof body[field] !== 'string' || body[field].trim() === '') {
      errors.push(`Field "${field}" must be a non-empty string`);
    }
  }

  const requiredNumbers = ['open', 'high', 'low', 'close', 'volume'];
  for (const field of requiredNumbers) {
    const val = Number(body[field]);
    if (Number.isNaN(val) || val < 0) {
      errors.push(`Field "${field}" must be a non-negative number`);
    }
  }

  if (body.time && isNaN(Date.parse(body.time))) {
    errors.push('Field "time" must be a valid ISO-8601 date string');
  }

  return errors;
}

/**
 * Naive constant-time string comparison that prevents timing-based secret leaks.
 * Not cryptographic-grade but sufficient for webhook validation in this context.
 */
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
