const http = require('http');
const data = JSON.stringify({
  message: "مرحبا طارق، كيف حالك؟",
  sessionId: "test-session",
  history: []
});
const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/chat/send',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};
const req = http.request(options, (res) => {
  let output = '';
  res.on('data', d => output += d);
  res.on('end', () => console.log('Chat Status:', res.statusCode, '\nResponse:', output));
});
req.write(data);
req.end();
