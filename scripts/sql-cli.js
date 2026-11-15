// Alat bantu dukungan: jalankan satu perintah SQL ke database aplikasi dan tampilkan hasilnya.
//   npm run sql -- "SELECT sale_no, total FROM sales ORDER BY id DESC LIMIT 10"
// Perintah selain SELECT hanya jalan dengan --write, dan backup otomatis dibuat dulu.
const db = require('../src/db');
const { writeBackupFile } = require('../src/services/backup');

const args = process.argv.slice(2); const write = args.includes('--write');
const sql = args.filter((a) => a !== '--write').join(' ').trim();
(async () => {
  if (!sql) throw new Error('Isi perintah SQL, contoh: npm run sql -- "SELECT COUNT(*) AS n FROM sales"');
  if (/^\s*(select|with|show|explain)\b/i.test(sql)) { console.table(await db.query(sql)); }
  else {
    if (!write) throw new Error('Perintah ini mengubah data. Tambahkan --write bila memang ingin menjalankannya.');
    console.log('Backup: ' + await writeBackupFile({ keep: 100 }));
    const r = await db.exec(sql); console.log(`Selesai (${r.rowCount} baris terpengaruh).`);
  }
  await db.close();
})().catch((e) => { console.error('GAGAL: ' + e.message); process.exit(1); });
