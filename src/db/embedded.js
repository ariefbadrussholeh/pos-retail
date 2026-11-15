// Database Postgres tertanam (PGlite) untuk pemasangan offline: data disimpan di sebuah folder, tidak perlu instal database.
// Dibuat meniru Pool milik `pg` (query, connect/release, end) agar sisa aplikasi tidak berubah.
// PGlite hanya punya satu koneksi, jadi semua query dan transaksi diantrekan satu per satu.
// Satu folder data hanya boleh dibuka satu proses: ada berkas kunci supaya aplikasi dan skrip tidak membukanya bersamaan.
const fs = require('fs');
const path = require('path');

function alive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

module.exports = function embedded(url, parsers) {
  const { PGlite } = require('@electric-sql/pglite');
  const dir = path.resolve(path.join(__dirname, '..', '..'), url.replace(/^pglite:(\/\/)?/i, '') || './data/pgdata');
  fs.mkdirSync(path.dirname(dir), { recursive: true });

  const lockFile = dir + '.lock';
  let held = null;
  try { held = +fs.readFileSync(lockFile, 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  if (held && held !== process.pid && alive(held)) {
    throw new Error(`Database sedang dipakai aplikasi POS lain (PID ${held}). Tutup aplikasi POS (jendela "jalankan") dulu, lalu ulangi.`);
  }
  fs.writeFileSync(lockFile, String(process.pid));
  const unlock = () => { try { if (+fs.readFileSync(lockFile, 'utf8') === process.pid) fs.unlinkSync(lockFile); } catch (_) {} };

  const lite = new PGlite(dir, { parsers });
  let closing = null;
  const close = () => { if (!closing) closing = lite.close().catch(() => {}).then(unlock); return closing; };
  process.on('exit', unlock);
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { close().then(() => process.exit(0)); });

  // antrean: satu pemakai pada satu waktu
  let tail = Promise.resolve();
  const acquire = () => { let release; const gate = new Promise((r) => { release = r; }); const prev = tail; tail = tail.then(() => gate); return prev.then(() => release); };

  const run = async (sql, params) => {
    if (params && params.length) { const r = await lite.query(sql, params); return { rows: r.rows, rowCount: r.affectedRows != null ? r.affectedRows : r.rows.length }; }
    const rs = await lite.exec(sql); const r = rs[rs.length - 1] || { rows: [] }; const rows = r.rows || [];
    return { rows, rowCount: r.affectedRows != null ? r.affectedRows : rows.length };
  };

  return {
    async query(sql, params) { const release = await acquire(); try { return await run(sql, params); } finally { release(); } },
    async connect() { const release = await acquire(); return { query: (sql, params) => run(sql, params), release }; },
    end: close,
  };
};
