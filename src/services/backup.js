// Ekspor seluruh data (semua toko) sebagai JSON; dipakai menu Backup & Restore dan skrip backup (scripts/backup-cli.js).
const db = require('../db');
const { TABLES, VERSION } = require('../db/schema');
const DATA_TABLES = TABLES.filter((t) => t !== 'app_meta'); // urutan sudah mengikuti dependensi FK

// write(teks) -> Promise; dipanggil berkali-kali (aliran), jadi memori kecil walau data besar
async function exportBackup(write) {
  await write(`{"app":"pos-retail","schema":${VERSION},"exported_at":${JSON.stringify(db.now())},"driver":"${db.client}","tables":{`);
  let first = true;
  for (const t of DATA_TABLES) {
    await write(`${first ? '' : ','}${JSON.stringify(t)}:[`);
    first = false;
    if (t === 'sale_docs') { // berkas besar: baca per beberapa baris agar memori kecil
      let last = 0; let n = 0;
      for (;;) {
        const rows = await db.query('SELECT * FROM sale_docs WHERE id > ? ORDER BY id LIMIT 10', [last]);
        if (!rows.length) break;
        await write((n++ ? ',' : '') + rows.map((r) => JSON.stringify(r)).join(','));
        last = rows[rows.length - 1].id;
      }
    } else {
      const rows = await db.query(`SELECT * FROM ${t}`);
      for (let i = 0; i < rows.length; i += 500) await write((i ? ',' : '') + rows.slice(i, i + 500).map((r) => JSON.stringify(r)).join(','));
    }
    await write(']');
  }
  await write('}}');
}

// Tulis backup ke berkas (folder `dir`, relatif ke folder aplikasi) dan simpan hanya `keep` berkas terbaru. Mengembalikan path berkas.
async function writeBackupFile({ dir = 'backups', keep = 30 } = {}) {
  const fs = require('fs'); const path = require('path'); const zlib = require('zlib');
  const root = path.join(__dirname, '..', '..'); const folder = path.resolve(root, dir);
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `backup-pos-${db.now().replace(/[-: ]/g, '')}.json.gz`);
  await new Promise((resolve, reject) => {
    const out = fs.createWriteStream(file); const gz = zlib.createGzip();
    gz.pipe(out); out.on('finish', resolve); out.on('error', reject); gz.on('error', reject);
    (async () => {
      const write = (t) => new Promise((ok) => (gz.write(t) ? ok() : gz.once('drain', ok)));
      await exportBackup(write); gz.end();
    })().catch(reject);
  });
  const all = fs.readdirSync(folder).filter((f) => /^backup-pos-\d{12,14}\.json\.gz$/.test(f)).sort().reverse();
  for (const old of all.slice(Math.max(keep, 1))) { try { fs.unlinkSync(path.join(folder, old)); } catch (_) {} }
  return file;
}
module.exports = { exportBackup, writeBackupFile, DATA_TABLES };
