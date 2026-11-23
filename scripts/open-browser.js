// Menunggu aplikasi siap lalu membuka browser bawaan ke alamat aplikasi. Dipakai jalankan.bat.
const http = require('http');
const { exec } = require('child_process');
const cfg = require('../src/config');
const url = `http://localhost:${cfg.port}/`;
const open = () => {
  if (process.platform !== 'win32') {
    return exec(process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`, () => process.exit(0));
  }
  // Windows: utamakan Chrome bila terpasang, kalau tidak pakai browser bawaan
  const key = (h) => `reg query "${h}\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe" /ve`;
  exec(`${key('HKCU')} || ${key('HKLM')}`, (e) => exec(e ? `start "" "${url}"` : `start "" chrome "${url}"`, () => process.exit(0)));
};
let tries = 0;
(function ping() {
  const req = http.get(url, (res) => { res.resume(); open(); });
  req.on('error', () => { if (++tries > 90) process.exit(1); setTimeout(ping, 1000); });
  req.setTimeout(2000, () => req.destroy());
})();
