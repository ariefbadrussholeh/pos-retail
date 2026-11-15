// Atur ulang password pengguna (mis. owner lupa password). Pakai: npm run reset:password  (atau reset-password.bat)
// Aplikasi harus berhenti dulu bila memakai database tertanam.
const readline = require('readline');
const bcrypt = require('bcryptjs');
const db = require('../src/db');

const rl = readline.createInterface({ input: process.stdin });
const queue = []; const waiting = [];
rl.on('line', (l) => (waiting.length ? waiting.shift()(l) : queue.push(l)));
rl.on('close', () => { while (waiting.length) waiting.shift()(''); });
const ask = (q) => { process.stdout.write(q); return new Promise((r) => (queue.length ? r(queue.shift()) : waiting.push(r))); };
(async () => {
  const users = await db.query('SELECT username, name, role, active FROM users ORDER BY role DESC, username');
  console.log('Pengguna:\n' + users.map((u) => `  ${u.username}  (${u.name}, ${u.role}${u.active ? '' : ', nonaktif'})`).join('\n'));
  const username = (await ask('\nUsername yang diatur ulang [owner]: ')).trim() || 'owner';
  const u = await db.one('SELECT id FROM users WHERE username = ?', [username]);
  if (!u) throw new Error('Username tidak ditemukan');
  const pw = (await ask('Password baru (minimal 6 karakter): ')).trim();
  if (pw.length < 6) throw new Error('Password terlalu pendek');
  await db.exec('UPDATE users SET password_hash = ?, active = 1 WHERE id = ?', [bcrypt.hashSync(pw, 10), u.id]);
  console.log(`Password ${username} diubah.`);
  rl.close(); await db.close();
})().catch((e) => { console.error('GAGAL: ' + e.message); process.exit(1); });
