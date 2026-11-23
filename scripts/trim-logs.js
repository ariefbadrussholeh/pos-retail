// Memangkas log server bila terlalu besar (> 10 MB, sisakan 1 MB terakhir). Dipanggil server-start.bat.
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'logs');
const MAX = 10 * 1024 * 1024; const KEEP = 1024 * 1024;
for (const f of ['out.log', 'err.log']) {
  const file = path.join(dir, f);
  try {
    const st = fs.statSync(file);
    if (st.size <= MAX) continue;
    const fd = fs.openSync(file, 'r'); const buf = Buffer.alloc(KEEP);
    fs.readSync(fd, buf, 0, KEEP, st.size - KEEP); fs.closeSync(fd);
    fs.writeFileSync(file, buf);
  } catch (_) {}
}
