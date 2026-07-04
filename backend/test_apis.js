const http = require('http');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

const endpoints = [
  { method: 'GET', path: '/projects' },
  { method: 'GET', path: '/blog' },
  { method: 'GET', path: '/skills' },
  { method: 'GET', path: '/settings' },
  { method: 'GET', path: '/categories' },
];

async function testEndpoint(endpoint) {
  return new Promise((resolve) => {
    const req = http.request(
      `${BASE_URL}${endpoint.path}`,
      { method: endpoint.method },
      (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch (e) {
            parsed = data;
          }
          resolve({ status: res.statusCode, data: parsed });
        });
      }
    );
    req.on('error', (e) => resolve({ status: 500, error: e.message }));
    req.end();
  });
}

async function runTests() {
  console.log('Testing APIs on', BASE_URL);
  let allPassed = true;

  for (const ep of endpoints) {
    const res = await testEndpoint(ep);
    if (res.status === 200) {
      console.log(`✅ [${ep.method}] ${ep.path} -> OK (${Array.isArray(res.data) ? res.data.length + ' items' : 'data received'})`);
    } else {
      console.log(`❌ [${ep.method}] ${ep.path} -> FAILED (${res.status})`, res.error || res.data);
      allPassed = false;
    }
  }

  if (allPassed) {
    console.log('\n🎉 All public GET endpoints are working correctly with SQLite!');
  } else {
    console.log('\n⚠️ Some endpoints failed. Please check the logs.');
  }
}

runTests();
