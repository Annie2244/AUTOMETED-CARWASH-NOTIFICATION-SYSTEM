const http = require('http');

function request(method, path, payload) {
  return new Promise((resolve, reject) => {
    const data = payload ? JSON.stringify(payload) : null;
    const options = {
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {},
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => resolve({ statusCode: res.statusCode, body }));
    });

    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  const health = await request('GET', '/api/health');
  console.log('health', health.statusCode, health.body);

  const register = await request('POST', '/api/auth/register', {
    name: 'Test User',
    email: 'test@example.com',
    password: 'secret123',
    role: 'customer',
  });
  console.log('register', register.statusCode, register.body);

  const login = await request('POST', '/api/auth/login', {
    email: 'test@example.com',
    password: 'secret123',
  });
  console.log('login', login.statusCode, login.body);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
