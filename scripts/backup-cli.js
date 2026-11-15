// Backup ke berkas: backups/backup-pos-TANGGAL.json.gz (format sama dengan menu Backup & Restore, bisa di-restore dari menu itu).
// Pakai: npm run backup  [-- --keep=30 --dir=backups --quiet]
// Catatan: bila memakai database tertanam (pglite:), aplikasi harus berhenti dulu; saat aplikasi jalan pakai menu Backup & Restore.
const db = require('../src/db');
const { writeBackupFile } = require('../src/services/backup');

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const quiet = process.argv.includes('--quiet');

(async () => {
  try { await db.one('SELECT COUNT(*) AS n FROM stores'); } catch (e) { if (!quiet) console.log('Belum ada data, backup dilewati.'); await db.close(); return; }
  const file = await writeBackupFile({ dir: arg('dir', 'backups'), keep: +arg('keep', 30) });
  if (!quiet) console.log('Backup tersimpan: ' + file);
  await db.close();
})().catch((e) => { console.error('GAGAL backup: ' + e.message); process.exit(1); });
