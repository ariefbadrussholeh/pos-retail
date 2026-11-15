// Menjalankan berkas patch dari folder patches/ (satu kali per berkas, urut nama). Untuk memperbaiki/mengubah data client tanpa akses langsung.
//   *.sql : perintah SQL dipisah titik koma di akhir baris; dijalankan dalam satu transaksi (gagal = batal semua).
//   *.js  : module.exports = async ({ db }) => { ... }   (pakai db.tx untuk transaksi)
// Sebelum menerapkan, backup otomatis dibuat. Berkas yang sudah sukses dicatat di tabel app_patches, jadi aman dijalankan ulang.
// Pakai: npm run patch   (atau terapkan-patch.bat). Tambah --dry untuk hanya melihat daftar patch yang akan dijalankan.
const fs = require('fs');
const path = require('path');
const db = require('../src/db');
const { writeBackupFile } = require('../src/services/backup');

const dir = path.join(__dirname, '..', 'patches');
const dry = process.argv.includes('--dry');

(async () => {
  await db.exec('CREATE TABLE IF NOT EXISTS app_patches (name VARCHAR(190) PRIMARY KEY, applied_at VARCHAR(19) NOT NULL)');
  fs.mkdirSync(dir, { recursive: true });
  const done = new Set((await db.query('SELECT name FROM app_patches')).map((r) => r.name));
  const todo = fs.readdirSync(dir).filter((f) => /\.(sql|js)$/i.test(f) && !f.startsWith('_') && !done.has(f)).sort();
  if (!todo.length) { console.log('Tidak ada patch baru di folder patches.'); await db.close(); return; }
  console.log(`Patch baru (${todo.length}):\n  - ${todo.join('\n  - ')}`);
  if (dry) { await db.close(); return; }
  try { console.log('Backup sebelum patch: ' + await writeBackupFile({ keep: 100 })); } catch (e) { throw new Error('Backup gagal, patch dibatalkan: ' + e.message); }
  for (const f of todo) {
    process.stdout.write(`Menerapkan ${f} ... `);
    const full = path.join(dir, f);
    if (/\.sql$/i.test(f)) {
      const text = fs.readFileSync(full, 'utf8').replace(/^\s*--.*$/gm, '');
      const stmts = text.split(/;\s*(?:\r?\n|$)/).map((x) => x.trim()).filter(Boolean);
      await db.tx(async (t) => { for (const st of stmts) await t.exec(st); });
    } else {
      const fn = require(full);
      if (typeof fn !== 'function') throw new Error('Patch .js harus berisi module.exports = async ({ db }) => { ... }');
      await fn({ db });
    }
    await db.exec('INSERT INTO app_patches (name, applied_at) VALUES (?, ?)', [f, db.now()]);
    console.log('selesai');
  }
  console.log('Semua patch berhasil diterapkan.');
  await db.close();
})().catch((e) => { console.error('\nGAGAL: ' + e.message + '\nPatch berikutnya tidak dijalankan. Backup sebelum patch ada di folder backups.'); process.exit(1); });
