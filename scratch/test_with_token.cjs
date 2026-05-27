const mongoose = require('c:/printy-glory-nodejs-final/printy-glory-supabase-backend/node_modules/mongoose');
const jwt = require('c:/printy-glory-nodejs-final/printy-glory-supabase-backend/node_modules/jsonwebtoken');

const MONGODB_URI = 'mongodb+srv://iamriyashyder_db_user:Y1vzmeIEojXAAtu8@cluster0.6vaihey.mongodb.net/test?retryWrites=true&w=majority';
const JWT_SECRET = '955866633f80e865cb42e90e2a3a71c06ae321e952c92414c3dcef3866008c7bc17590bd5916ca29613bd88319c7f2b71f38c39a5c098d7de97a46f99583b9fe';

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');
  
  const User = mongoose.model('User', new mongoose.Schema({ email: String, role: String }));
  const user = await User.findOne({ role: 'admin' }) || await User.findOne({});
  if (!user) {
    console.error('No user found');
    process.exit(1);
  }
  
  const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  
  const Order = mongoose.model('Order', new mongoose.Schema({}));
  const order = await Order.findOne({});
  if (!order) {
    console.error('No order found');
    process.exit(1);
  }

  // 1x1 pixel PNG bytes
  const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const buffer = Buffer.from(base64Png, 'base64');
  const mockFile = new Blob([buffer], { type: 'image/png' });

  const formData = new FormData();
  formData.append('approvalImage', mockFile, 'test.png');

  try {
    const res = await fetch(`http://127.0.0.1:3000/admin/orders/${order._id}/request-approval`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    console.log('Response Status:', res.status);
    const text = await res.text();
    console.log('Response Body:', text);
  } catch (err) {
    console.error('Fetch error:', err);
  }
  
  await mongoose.disconnect();
}

run().catch(console.error);
