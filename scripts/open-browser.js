// Menunggu aplikasi siap lalu membuka browser bawaan ke alamat aplikasi. Dipakai jalankan.bat.
const http = require('http');
const { exec } = require('child_process');
const cfg = require('../src/config');
const url = `http://localhost:${cfg.port}/`;
const open = () => {
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => process.exit(0));
};
let tries = 0;
(function ping() {
  const req = http.get(url, (res) => { res.resume(); open(); });
  req.on('error', () => { if (++tries > 90) process.exit(1); setTimeout(ping, 1000); });
  req.setTimeout(2000, () => req.destroy());
})();
