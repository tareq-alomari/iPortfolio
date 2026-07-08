async function test() {
  const res2 = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'tareq.software.devloper@gmail.com', password: 'Tareq@2024' })
  });
  const data2 = await res2.json();
  const token = data2.token;

  console.log('\nGetting sessions...');
  const res3 = await fetch('http://localhost:5000/api/chat/admin/sessions', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const body3 = await res3.json();
  console.log('Sessions Status:', res3.status);
  console.log('Sessions Response:', body3);
}
test();
