const http = require('http');
const fs = require('fs');

const payload = JSON.stringify({ name: 'Delete Test', email: 'deletetest@example.com', password: 'abc123' });

function request(path, method, body) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: 'localhost', port: 3000, path, method, headers: { 'Content-Type': 'application/json' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

(async () => {
  try {
    const created = await request('/api/customers', 'POST', payload);
    const createdData = JSON.parse(created.body);
    const id = createdData.id;
    const deleted = await request(`/api/customers/${id}`, 'DELETE');
    fs.writeFileSync('delete-repro.txt', JSON.stringify({ created, deleted }, null, 2));
  } catch (error) {
    fs.writeFileSync('delete-repro.txt', JSON.stringify({ error: error.message }, null, 2));
  }
})();
