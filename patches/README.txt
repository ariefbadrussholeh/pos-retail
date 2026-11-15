FOLDER PATCH
============
Taruh berkas patch dari penyedia aplikasi di folder ini (berkas .sql atau .js),
lalu tutup jalankan.bat dan klik dua kali terapkan-patch.bat.

- Patch dijalankan berurutan menurut nama berkas, masing-masing hanya satu kali.
- Backup otomatis dibuat sebelum patch diterapkan (folder backups).
- Patch .sql dijalankan dalam satu transaksi: bila ada yang gagal, tidak ada yang berubah.
- Berkas berawalan _ (garis bawah) diabaikan.

Untuk penyedia aplikasi:
  *.sql : perintah SQL, pisahkan dengan titik koma di akhir baris. Komentar dengan --
  *.js  : module.exports = async ({ db }) => { await db.tx(async (t) => { await t.exec('UPDATE ...', [param]); }); };
Contoh nama: 2026-11-20-perbaiki-hpp.sql
