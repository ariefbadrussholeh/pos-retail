# Pemasangan offline di Windows (satu komputer)

Tanpa instal database apa pun: data disimpan di folder `data\pgdata` (Postgres tertanam). Semua dijalankan dengan klik dua kali.

## Persiapan sekali saja
1. Pasang **Node.js LTS** (https://nodejs.org). Pasang **Git** bila ingin update lewat `update.bat`.
2. Salin folder aplikasi ke komputer (mis. `C:\pos-retail`), atau `git clone`.
3. Klik **install.bat** (perlu internet satu kali untuk mengunduh komponen). Ia membuat `.env`, database, dan akun awal `owner` / `owner123`. **Segera ganti password.**

## Pemakaian harian
| File | Fungsi |
|---|---|
| **jalankan.bat** | Membuka Chrome ke aplikasi, lalu jendelanya menutup sendiri. Server sudah hidup di background; bila belum (komputer baru dihidupkan) ia menyalakan dulu. |
| **server-start.bat** | Menyalakan server di background lewat pm2 (restart otomatis bila mati). Jendela boleh ditutup. Dipakai juga untuk restart. |
| **server-stop.bat** | Menghentikan server sepenuhnya. |
| **server-cek.bat** | Cek kesehatan: server, database, jumlah restart otomatis, backup terakhir, log kesalahan. Bila tidak sehat, menawarkan menyalakan ulang. |
| **server-autostart.bat** | Mendaftarkan server menyala otomatis tiap Windows login (sudah dilakukan install.bat). `server-autostart.bat hapus` untuk membatalkan. |
| **update.bat** | `git pull` + komponen baru + migrasi database + patch. Server dihentikan sebentar lalu dinyalakan lagi. Perlu internet. |
| **update-zip.bat** | Update tanpa internet: seret zip versi baru ke file ini (atau simpan sebagai `update.zip` di folder ini). `data`, `backups`, `.env` tidak disentuh. |
| **backup.bat** | Backup tambahan sekarang ke folder `backups`. |
| **terapkan-patch.bat** | Menerapkan berkas patch dari folder `patches` (lihat di bawah). |
| **reset-password.bat** | Atur ulang password pengguna (mis. owner lupa password). |

**Backup harian otomatis**: server membuat satu backup per hari (bila berkas hari itu belum ada), disimpan 60 terakhir di folder `backups`. Matikan dengan `AUTO_BACKUP=0` di `.env`.

Skrip yang menyentuh database langsung (update, backup, patch, reset password) menghentikan server sebentar dan menyalakannya lagi sendiri, karena database tertanam hanya boleh dibuka satu proses. Log server ada di folder `logs`.

Alamat aplikasi: http://localhost:3000. Dari komputer lain di jaringan toko: `http://IP-KOMPUTER:3000` (izinkan port 3000 di Windows Firewall).

## Yang wajib dijaga
- Folder **`data`** adalah seluruh data toko. Jangan dihapus. Salin folder `backups` ke flashdisk/komputer lain secara berkala (komputer rusak = data hilang).
- Mati listrik mendadak biasanya aman (database punya log pemulihan), tetapi backup tetap perlu.

## Memperbaiki / mengubah data client yang offline
Pola yang disarankan (aman, bisa diuji dulu di komputer Anda):

1. **Client kirim backup**: klik `backup.bat` (atau menu Backup & Restore), kirim berkas `.json.gz` terbaru lewat WhatsApp/Drive/flashdisk.
2. **Anda pulihkan di komputer sendiri**: aplikasi Anda, menu Backup & Restore, Restore. Cek datanya, buat perbaikannya, dan **uji**.
3. **Tulis patch** (`.sql` atau `.js`) dan kirim ke client.
4. **Client menaruh patch di folder `patches`**, menutup `jalankan.bat`, lalu klik **terapkan-patch.bat**. Sebelum berjalan, backup otomatis dibuat; patch `.sql` bersifat semua-atau-tidak-sama-sekali; tiap patch hanya berjalan sekali (dicatat di tabel `app_patches`).

Contoh `patches\2026-11-20-perbaiki-hpp.sql`:
```sql
-- HPP faktur tertentu salah input
UPDATE sale_items SET cost = 9500
WHERE sale_id = (SELECT id FROM sales WHERE sale_no = '04 / XI / AJS / 2026');
```
Contoh patch `.js` (untuk logika lebih rumit): `module.exports = async ({ db }) => { await db.tx(async (t) => { await t.exec('UPDATE ...', [param]); }); };`

Cara lain:
- **Akses jarak jauh** (RustDesk / AnyDesk / Tailscale): paling cepat untuk perbaikan langsung. Dari sana Anda bisa memakai `npm run sql -- "SELECT ..."` (SELECT bebas; perintah yang mengubah data harus `--write` dan otomatis membuat backup).
- **Dikerjakan lewat aplikasi**: banyak koreksi (harga dasar, nomor faktur, subtotal/PPN/PPH) kini bisa dilakukan sendiri lewat menu Ubah faktur.

Catatan: karena database tertanam tidak bisa dibuka alat SQL lain saat aplikasi berjalan, jangan mengandalkan klien SQL langsung ke komputer client. Gunakan backup, patch, atau akses jarak jauh.

## Bila ingin memakai database server (MySQL/Postgres) di Windows
Isi `DATABASE_URL` di `.env` seperti di README, lalu skrip yang sama berjalan tanpa perubahan (kunci "Database sedang dipakai" hanya berlaku untuk database tertanam).
