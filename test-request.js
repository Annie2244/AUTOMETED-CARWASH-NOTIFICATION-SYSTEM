const http = require('http');
const fs = require('fs');
const req = http.request({ hostname: 'localhost', port: 3000, path: '/api/health', method: 'GET' }, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    fs.writeFileSync('health-response.txt', `status=${res.statusCode}\n${body}`);
    console.log('wrote health-response.txt');
  });
});
req.on('error', (err) => {
  fs.writeFileSync('health-response.txt', `ERROR ${err.message}`);
  console.error(err);
});
req.end();
