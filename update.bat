@echo off
setlocal
cd /d "%~dp0"
title Update POS Retail
echo ===== UPDATE POS RETAIL (git) =====
echo Server dihentikan sebentar dan dinyalakan lagi otomatis setelah update.
echo.
where git >nul 2>nul
if errorlevel 1 (
  echo Git belum terpasang. Gunakan update-zip.bat bila tidak memakai git.
  pause
  exit /b 1
)
if not exist .git (
  echo Folder ini bukan hasil git clone. Gunakan update-zip.bat.
  pause
  exit /b 1
)
call _jeda.bat
echo [1/4] Backup sebelum update...
call node scripts\backup-cli.js --keep=60
if errorlevel 1 goto GAGAL
echo [2/4] Mengambil versi terbaru (perlu internet)...
git pull
if errorlevel 1 goto GAGAL
echo [3/4] Memasang komponen...
call npm install --no-audit --no-fund
if errorlevel 1 goto GAGAL
echo [4/4] Memperbarui database dan menerapkan patch...
call node scripts\init-db.js
if errorlevel 1 goto GAGAL
call node scripts\apply-patch.js
if errorlevel 1 goto GAGAL
echo.
call _lanjut.bat
echo UPDATE SELESAI. Klik jalankan.bat.
pause
exit /b 0

:GAGAL
echo.
echo UPDATE GAGAL. Foto layar ini dan kirim ke penyedia aplikasi. Data aman: backup ada di folder backups.
pause
exit /b 1
