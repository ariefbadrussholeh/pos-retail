// Backup otomatis harian: dijalankan di dalam proses server. Bila berkas backup hari ini belum ada, buat satu.
// Aktif bila server dijalankan langsung (bukan Vercel) dan AUTO_BACKUP bukan "0". Simpan 60 berkas terakhir (AUTO_BACKUP_KEEP).
const fs = require('fs');
const path = require('path');
const db = require('../db');
const { writeBackupFile } = require('./backup');

const DIR = process.env.BACKUP_DIR || 'backups';
const KEEP = +process.env.AUTO_BACKUP_KEEP || 60;

function hasToday() {
  const root = path.join(__dirname, '..', '..');
  const folder = path.resolve(root, DIR);
  const prefix = 'backup-pos-' + db.today().replace(/-/g, '');
  try { return fs.readdirSync(folder).some((f) => f.startsWith(prefix) && f.endsWith('.json.gz')); } catch (_) { return false; }
}

async function check(ensureSchema) {
  try {
    if (hasToday()) return null;
    if (ensureSchema) await ensureSchema();
    const file = await writeBackupFile({ dir: DIR, keep: KEEP });
    console.log('Backup harian tersimpan: ' + file);
    return file;
  } catch (e) { console.error('Backup harian gagal: ' + e.message); return null; }
}

// Cek 20 detik setelah start, lalu tiap 30 menit (menangkap pergantian hari bila server menyala terus).
function start(ensureSchema) {
  if (process.env.VERCEL || process.env.AUTO_BACKUP === '0') return;
  setTimeout(() => check(ensureSchema), 20000).unref();
  setInterval(() => check(ensureSchema), 30 * 60 * 1000).unref();
}
module.exports = { start, check, hasToday };
