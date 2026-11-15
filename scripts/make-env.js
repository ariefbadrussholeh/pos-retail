// Membuat .env untuk pemasangan offline satu komputer (database tertanam, tanpa instal database). Tidak menimpa .env yang sudah ada.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const file = path.join(__dirname, '..', '.env');
if (fs.existsSync(file)) { console.log('.env sudah ada, tidak diubah.'); process.exit(0); }
fs.writeFileSync(file, [
  '# Dibuat otomatis oleh install.bat (pemasangan offline).',
  '# Database tertanam: data ada di folder data\\pgdata. Jangan hapus folder data!',
  'DATABASE_URL=pglite:./data/pgdata',
  'DB_SSL=false',
  'PORT=3000',
  'APP_TZ=Asia/Jakarta',
  `JWT_SECRET=${crypto.randomBytes(32).toString('hex')}`,
  'COOKIE_SECURE=false',
  'ADMIN_USER=owner',
  'ADMIN_PASSWORD=owner123',
  'ADMIN_NAME=Pemilik Toko',
  '',
].join('\n'));
console.log('.env dibuat (database tertanam).');
