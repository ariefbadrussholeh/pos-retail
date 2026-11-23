// Cek server POS.  Pakai: node scripts/server-check.js [--quiet] [--wait=60]
//   --quiet  : tanpa tampilan, hanya kode keluar (0 = sehat, 1 = tidak)
//   --wait=N : tunggu sampai N detik sampai server sehat
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const cfg = require('../src/config');
const root = path.join(__dirname, '..');
const quiet = process.argv.includes('--quiet');
const waitArg = process.argv.find((a) => a.startsWith('--wait='));
const waitSec = waitArg ? +waitArg.slice(7) : 0;
const log = (...a) => { if (!quiet) console.log(...a); };

function health() {
  return new Promise((resolve) => {
    const r = http.get({ host: '127.0.0.1', port: cfg.port, path: '/api/health', timeout: 3000 }, (x) => {
      let b = ''; x.on('data', (d) => { b += d; });
      x.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (_) {} resolve({ code: x.statusCode, json: j }); });
    });
    r.on('error', () => resolve(null));
    r.on('timeout', () => { r.destroy(); resolve(null); });
  });
}
const isOk = (h) => !!(h && h.code === 200 && h.json && h.json.ok);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function pm2Info() {
  return new Promise((resolve) => {
    const bin = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'pm2.cmd' : 'pm2');
    if (!fs.existsSync(bin)) return resolve(null);
    exec(`"${bin}" jlist`, { cwd: root, timeout: 20000 }, (err, out) => {
      if (err) return resolve(null);
      const i = out.indexOf('[{'); const j = i >= 0 ? out.slice(i) : out.slice(out.indexOf('['));
      try { resolve(JSON.parse(j).find((p) => p.name === 'pos-retail') || null); } catch (_) { resolve(null); }
    });
  });
}
const dur = (ms) => { const s = Math.floor(ms / 1000); const d = Math.floor(s / 86400); const h = Math.floor((s % 86400) / 3600); const m = Math.floor((s % 3600) / 60); return (d ? d + ' hari ' : '') + (h ? h + ' jam ' : '') + m + ' menit'; };

function tail(file, n) {
  try { return fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(-n); } catch (_) { return []; }
}

(async () => {
  let h = await health();
  const t0 = Date.now();
  while (!isOk(h) && waitSec && Date.now() - t0 < waitSec * 1000) { await sleep(1000); h = await health(); }
  if (quiet) process.exit(isOk(h) ? 0 : 1);

  console.log('===== CEK SERVER POS RETAIL =====');
  console.log(`Alamat      : http://localhost:${cfg.port}/`);
  console.log('Server      : ' + (isOk(h) ? `SEHAT (versi ${h.json.version}, berjalan ${dur(h.json.uptime * 1000)})` : 'TIDAK MERESPONS'));
  if (isOk(h)) console.log('Database    : OK');
  else if (h && h.json && h.json.error) console.log('Database    : ERROR - ' + h.json.error);
  const p = await pm2Info();
  if (p) {
    const e = p.pm2_env || {};
    console.log(`Proses (pm2): ${e.status}, restart otomatis ${e.restart_time}x, memori ${Math.round(((p.monit || {}).memory || 0) / 1048576)} MB`);
    if (e.status === 'online' && e.pm_uptime) console.log('Hidup sejak : ' + dur(Date.now() - e.pm_uptime) + ' yang lalu');
  } else console.log('Proses (pm2): belum terdaftar (server belum pernah dinyalakan lewat server-start.bat)');
  try {
    const dir = path.resolve(root, process.env.BACKUP_DIR || 'backups');
    const fl = fs.readdirSync(dir).filter((f) => /^backup-pos-\d+\.json\.gz$/.test(f)).sort();
    if (fl.length) { const last = fl[fl.length - 1]; console.log(`Backup akhir: ${last} (${Math.round(fs.statSync(path.join(dir, last)).size / 1024)} KB, total ${fl.length} berkas)`); }
    else console.log('Backup akhir: belum ada');
  } catch (_) { console.log('Backup akhir: belum ada'); }
  const errs = tail(path.join(root, 'logs', 'err.log'), 8);
  if (errs.length) { console.log('\nCatatan kesalahan terakhir (logs\\err.log):'); errs.forEach((l) => console.log('  ' + l)); }
  process.exit(isOk(h) ? 0 : 1);
})();
