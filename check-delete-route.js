const http = require('http');
const fs = require('fs');
const req = http.request({ hostname: 'localhost', port: 3000, path: '/api/customers/14', method: 'DELETE' }, (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    fs.writeFileSync('delete-route-response.txt', `status=${res.statusCode}\n${body}`);
    console.log('wrote delete-route-response.txt');
  });
});
req.on('error', (err) => {
  fs.writeFileSync('delete-route-response.txt', `ERROR ${err.message}`);
  console.error(err);
});
req.end();
