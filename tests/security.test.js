const test = require('node:test');
const assert = require('node:assert/strict');
const { securityHeaders, getAllowedOrigins, createRateLimiter } = require('../src/middleware/security');

test('securityHeaders adds baseline browser security headers', () => {
  const headers = {};
  let continued = false;
  securityHeaders({}, { setHeader: (key, value) => { headers[key] = value; } }, () => { continued = true; });
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(continued, true);
});

test('getAllowedOrigins parses configured origins and adds local development origins', () => {
  const origins = getAllowedOrigins({ NODE_ENV: 'development', CORS_ORIGINS: 'https://one.example, https://two.example' });
  assert.deepEqual(origins, [
    'https://one.example',
    'https://two.example',
    'http://localhost:4100',
    'http://127.0.0.1:4100'
  ]);
});

test('getAllowedOrigins does not add localhost in production', () => {
  assert.deepEqual(getAllowedOrigins({ NODE_ENV: 'production', CORS_ORIGINS: 'https://app.example' }), ['https://app.example']);
});

test('createRateLimiter blocks requests after the configured limit and resets its window', () => {
  let time = 1000;
  const limiter = createRateLimiter({ windowMs: 100, max: 2, now: () => time });
  const call = () => {
    const headers = {};
    let nextCalled = false;
    let statusCode = 200;
    let payload;
    const res = {
      setHeader: (key, value) => { headers[key] = value; },
      status: code => { statusCode = code; return res; },
      json: body => { payload = body; return res; }
    };
    limiter({ ip: '127.0.0.1' }, res, () => { nextCalled = true; });
    return { headers, nextCalled, statusCode, payload };
  };

  assert.equal(call().nextCalled, true);
  assert.equal(call().nextCalled, true);
  const blocked = call();
  assert.equal(blocked.statusCode, 429);
  assert.equal(blocked.payload.error, 'Too many requests. Please try again later.');
  time += 101;
  assert.equal(call().nextCalled, true);
});
