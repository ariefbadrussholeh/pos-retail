@echo off
setlocal
cd /d "%~dp0"
title POS Retail - JANGAN TUTUP JENDELA INI
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Klik install.bat dulu.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Belum diinstal. Menjalankan install.bat ...
  call install.bat
  if errorlevel 1 exit /b 1
)
if not exist .env call node scripts\make-env.js
echo Membuat backup otomatis (30 terakhir disimpan di folder backups)...
call node scripts\backup-cli.js --keep=30 --quiet
echo.
echo Menjalankan POS Retail. Browser akan terbuka sendiri.
echo Untuk berhenti: tutup jendela ini.
echo.
start "" /b node scripts\open-browser.js
call npm start
echo.
echo Aplikasi berhenti. Bila ada pesan kesalahan di atas, foto dan kirim ke penyedia aplikasi.
pause
