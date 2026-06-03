const fs = require('fs');

async function test() {
  const formData = new FormData();
  // We'll just send a string to see if the multer middleware crashes, or if we bypass it.
  formData.append('approvalImage', 'https://example.com/test.png');

  try {
    const res = await fetch('http://localhost:3000/admin/orders/123/request-approval', {
      method: 'PATCH',
      // No auth header needed if we just want to see if the route crashes before auth (wait, auth is before the route)
    });
    console.log('Status:', res.status);
    console.log('Body:', await res.text());
  } catch (err) {
    console.error('Fetch error:', err);
  }
}
test();
