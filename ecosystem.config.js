// Konfigurasi pm2: server jalan di background, otomatis hidup lagi bila mati. Dipakai server-start.bat.
module.exports = {
  apps: [{
    name: 'pos-retail',
    script: 'src/server.js',
    cwd: __dirname,
    autorestart: true,
    restart_delay: 3000,
    max_restarts: 1000,
    min_uptime: '10s',
    max_memory_restart: '600M',
    time: true,
    merge_logs: true,
    out_file: 'logs/out.log',
    error_file: 'logs/err.log',
  }],
};
