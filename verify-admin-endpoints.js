const http = require('http');
const endpoints = ['/api/customers', '/api/services', '/api/bookings', '/api/payments'];
let pending = endpoints.length;
function makeRequest(path) {
  const req = http.request({ hostname: 'localhost', port: 3000, path, method: 'GET' }, (res) => {
    let body = '';
    res.on('data', (chunk) => { body += chunk; });
    res.on('end', () => {
      console.log(path, res.statusCode, body.substring(0, 320).replace(/\n/g, ' '));
      if (!--pending) process.exit(0);
    });
  });
  req.on('error', (err) => {
    console.error(path, 'ERROR', err.message);
    if (!--pending) process.exit(0);
  });
  req.end();
}
endpoints.forEach(makeRequest);
