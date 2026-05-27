const cloudinary = require('c:/printy-glory-nodejs-final/printy-glory-supabase-backend/node_modules/cloudinary').v2;

cloudinary.config({
  cloud_name: 'dkcspcrhq',
  api_key: '822278841525419',
  api_secret: 'DqQJ1Tt34TZFtiVaJh31BvwE85E'
});

async function run() {
  try {
    console.log('Attempting upload...');
    const res = await cloudinary.uploader.upload('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
    console.log('Upload success:', res.secure_url);
  } catch (err) {
    console.error('Upload failed:', err);
  }
}
run();
